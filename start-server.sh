#!/bin/bash

# Vercel Sandbox MCP Server Launch Script

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting Vercel Sandbox MCP Server${NC}"

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  No .env file found. Creating one from .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}✅ Created .env file from .env.example${NC}"
        echo -e "${YELLOW}📝 Please edit .env file with your Vercel credentials before running again${NC}"
        exit 1
    else
        echo -e "${RED}❌ No .env.example file found. Please create a .env file manually${NC}"
        exit 1
    fi
fi

# Source the .env file
echo -e "${BLUE}📄 Loading environment variables from .env...${NC}"
set -a  # automatically export all variables
source .env

# Source .env.local if it exists (overrides .env values)
if [ -f ".env.local" ]; then
    echo -e "${BLUE}📄 Loading local environment overrides from .env.local...${NC}"
    source .env.local
fi

set +a  # stop automatically exporting

# Check if the project is built
if [ ! -d "dist" ]; then
    echo -e "${YELLOW}🔨 No dist directory found. Building project...${NC}"
    pnpm build
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Build completed successfully${NC}"
    else
        echo -e "${RED}❌ Build failed${NC}"
        exit 1
    fi
fi

# Check if we have any authentication method
if [ -z "$VERCEL_OIDC_TOKEN" ] && [ -z "$VERCEL_TOKEN" ]; then
    echo -e "${YELLOW}⚠️  No authentication tokens found in environment${NC}"
    echo -e "${YELLOW}💡 You can set up authentication by:${NC}"
    echo -e "${YELLOW}   1. Running 'vercel link && vercel env pull' (recommended)${NC}"
    echo -e "${YELLOW}   2. Setting VERCEL_TOKEN, VERCEL_TEAM_ID, and VERCEL_PROJECT_ID in .env${NC}"
    echo -e "${YELLOW}🔄 Starting server anyway (authentication will be required for API calls)${NC}"
fi

# Start the server
echo -e "${GREEN}🎯 Starting MCP server...${NC}"
echo -e "${BLUE}📡 Server will communicate via stdio${NC}"
echo -e "${YELLOW}💡 To stop the server, press Ctrl+C${NC}"
echo ""

# Run the server
node dist/index.js
