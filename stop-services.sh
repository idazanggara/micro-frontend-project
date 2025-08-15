#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🛑 Stopping ERP Platform Services${NC}"
echo -e "${BLUE}===================================${NC}"
echo ""

# Function to kill process on port
kill_port() {
    local port=$1
    local name=$2
    local pids=$(lsof -ti :$port 2>/dev/null)
    
    if [ -n "$pids" ]; then
        echo -e "${YELLOW}🔄 Stopping $name (port $port)...${NC}"
        echo $pids | xargs kill -9 2>/dev/null
        sleep 1
        
        # Check if still running
        if lsof -ti :$port >/dev/null 2>&1; then
            echo -e "   ${RED}✗${NC} Failed to stop $name"
        else
            echo -e "   ${GREEN}✓${NC} $name stopped successfully"
        fi
    else
        echo -e "   ${GREEN}✓${NC} $name not running (port $port)"
    fi
}

# Stop all ERP services
echo -e "${YELLOW}🔍 Stopping all ERP services...${NC}"
echo ""

kill_port 5000 "Base-app (Shell)"
kill_port 5001 "Control Panel"
kill_port 3001 "API Server"
kill_port 5004 "Inventory Module"
kill_port 5005 "CRM Module"
kill_port 5006 "HR Module"
kill_port 5007 "Employee Module"

echo ""
echo -e "${GREEN}✅ All services have been stopped!${NC}"
echo ""
echo -e "${BLUE}💡 To start services again, use:${NC}"
echo -e "   ${YELLOW}npm run dev${NC}          - Start all modules"
echo -e "   ${YELLOW}npm run dev:minimal${NC}  - Start minimal setup"
echo -e "   ${YELLOW}npm run dev:with-api${NC} - Start shell + API only"