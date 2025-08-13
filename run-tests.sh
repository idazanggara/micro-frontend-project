#!/bin/bash

echo "🚀 Starting Dynamic Module Registration Test Environment"
echo "======================================================"

# Colors untuk output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function untuk check if port is available
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        return 1
    else
        return 0
    fi
}

# Function untuk start background process
start_background() {
    local port=$1
    local name=$2
    
    if check_port $port; then
        echo -e "${GREEN}✓${NC} Starting $name on port $port..."
        PORT=$port node mock-module-server.js > logs/mock-$port.log 2>&1 &
        echo $! > .pid-$port
        sleep 2
        if check_port $port; then
            echo -e "${RED}✗${NC} Failed to start $name on port $port"
            return 1
        else
            echo -e "${GREEN}✓${NC} $name is running on http://localhost:$port"
            return 0
        fi
    else
        echo -e "${YELLOW}⚠${NC} Port $port is already in use, skipping $name"
        return 0
    fi
}

# Function untuk stop all background processes
cleanup() {
    echo -e "\\n${YELLOW}🛑 Stopping all test servers...${NC}"
    for pidfile in .pid-*; do
        if [ -f "$pidfile" ]; then
            pid=$(cat "$pidfile")
            kill $pid 2>/dev/null
            rm "$pidfile"
        fi
    done
    echo -e "${GREEN}✓${NC} All test servers stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Create logs directory
mkdir -p logs

echo -e "${BLUE}📋 Testing Scenarios Available:${NC}"
echo "1. Basic module registration (port 5010)"
echo "2. Multiple modules (ports 5010, 5011, 5012)"
echo "3. Module discovery (ports 5013, 5014, 5015)"
echo "4. All scenarios (ports 5010-5015)"
echo "5. Custom port"
echo ""

read -p "Choose scenario (1-5): " scenario

case $scenario in
    1)
        echo -e "${BLUE}🧪 Starting Basic Module Registration Test${NC}"
        start_background 5010 "Test Module"
        ;;
    2)
        echo -e "${BLUE}🧪 Starting Multiple Modules Test${NC}"
        start_background 5010 "Test Module 1"
        start_background 5011 "Test Module 2" 
        start_background 5012 "Test Module 3"
        ;;
    3)
        echo -e "${BLUE}🧪 Starting Module Discovery Test${NC}"
        start_background 5013 "Discovery Module 1"
        start_background 5014 "Discovery Module 2"
        start_background 5015 "Discovery Module 3"
        ;;
    4)
        echo -e "${BLUE}🧪 Starting All Test Scenarios${NC}"
        start_background 5010 "Basic Test Module"
        start_background 5011 "Multi Test Module 2"
        start_background 5012 "Multi Test Module 3"
        start_background 5013 "Discovery Module 1"
        start_background 5014 "Discovery Module 2"
        start_background 5015 "Discovery Module 3"
        ;;
    5)
        read -p "Enter custom port: " custom_port
        if [[ $custom_port =~ ^[0-9]+$ ]] && [ $custom_port -ge 3000 ] && [ $custom_port -le 65535 ]; then
            echo -e "${BLUE}🧪 Starting Custom Module on Port $custom_port${NC}"
            start_background $custom_port "Custom Test Module"
        else
            echo -e "${RED}✗${NC} Invalid port number. Must be between 3000-65535"
            exit 1
        fi
        ;;
    *)
        echo -e "${RED}✗${NC} Invalid scenario selected"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}🎯 Test Environment Ready!${NC}"
echo "=============================="
echo ""
echo -e "${BLUE}📖 Next Steps:${NC}"
echo "1. Open your browser to http://localhost:5000"
echo "2. Navigate to 'Manage Modules' in the sidebar"
echo "3. Click 'Add Module' to register test modules"
echo "4. Use the 'Discovery' tab to auto-detect running modules"
echo ""
echo -e "${BLUE}🔗 Quick Links:${NC}"

# Show running modules
for port in {5010..5015}; do
    if ! check_port $port; then
        echo "   • Test Module on port $port: http://localhost:$port"
    fi
done

echo ""
echo -e "${BLUE}📊 Log Files:${NC}"
echo "   • Check logs/ directory for detailed server logs"
echo ""
echo -e "${YELLOW}💡 Pro Tips:${NC}"
echo "   • Use 'Discovery' feature to automatically detect modules"
echo "   • Test health monitoring by stopping/starting servers"
echo "   • Try registering same port twice to test conflict detection"
echo "   • Test cross-session persistence by opening new browser tabs"
echo ""
echo -e "${GREEN}🚀 Happy Testing!${NC}"
echo ""
echo "Press Ctrl+C to stop all test servers"

# Keep script running
while true; do
    sleep 1
done