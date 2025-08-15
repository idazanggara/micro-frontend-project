#!/bin/bash

# Colors untuk output yang indah
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting ERP Microfrontend Platform${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

# Function to check if port is available
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        return 1
    else
        return 0
    fi
}

# Check if all required ports are available
echo -e "${YELLOW}🔍 Checking port availability...${NC}"
ports=(5000 5001 3001 5004 5005 5006 5007)
port_names=("Base-app" "Control-Panel" "API-Server" "Inventory" "CRM" "HR" "Employee")
all_ports_available=true

for i in "${!ports[@]}"; do
    port=${ports[$i]}
    name=${port_names[$i]}
    
    if check_port $port; then
        echo -e "   ${GREEN}✓${NC} Port $port available for $name"
    else
        echo -e "   ${RED}✗${NC} Port $port is already in use (needed for $name)"
        all_ports_available=false
    fi
done

echo ""

if [ "$all_ports_available" = false ]; then
    echo -e "${YELLOW}⚠️  Some ports are in use. Do you want to continue anyway? (y/N)${NC}"
    read -r response
    if [[ ! "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        echo -e "${RED}❌ Exiting...${NC}"
        exit 1
    fi
fi

echo -e "${GREEN}🎯 Starting all ERP modules...${NC}"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing root dependencies...${NC}"
    npm install
fi

# Check if concurrently is installed
if ! npm list concurrently > /dev/null 2>&1; then
    echo -e "${YELLOW}📦 Installing concurrently...${NC}"
    npm install --save-dev concurrently
fi

# Start all modules
echo -e "${BLUE}🔥 Launching all services...${NC}"
echo ""
echo -e "${PURPLE}📋 Services starting:${NC}"
echo -e "   ${BLUE}[SHELL]${NC}      Base-app (Shell)     → http://localhost:5000"
echo -e "   ${GREEN}[CTRL-PANEL]${NC} Control Panel        → http://localhost:5001"
echo -e "   ${CYAN}[API]${NC}        API Server           → http://localhost:3001"
echo -e "   ${YELLOW}[INVENTORY]${NC}  Inventory Module     → http://localhost:5004"
echo -e "   ${PURPLE}[CRM]${NC}        CRM Module           → http://localhost:5005"
echo -e "   ${CYAN}[HR]${NC}         HR Module            → http://localhost:5006"
echo -e "   ${RED}[EMPLOYEE]${NC}   Employee Module      → http://localhost:5007"
echo ""
echo -e "${YELLOW}💡 Tip: Wait for all modules to start, then visit http://localhost:5000${NC}"
echo -e "${YELLOW}📖 Use 'Manage Modules' to register the running modules dynamically!${NC}"
echo -e "${YELLOW}🔧 API Server (port 3001) handles module persistence and configuration${NC}"
echo ""
echo -e "${GREEN}🚀 Starting all modules now...${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

# Run the main dev command
npm run dev