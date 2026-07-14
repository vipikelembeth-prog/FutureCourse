# Complete MCP + Obsidian Implementation Guide

## What We're Building
ṅ
A working MCP (Model Context Protocol) server that:
- Reads your Obsidian vault (`d:\Fun Project\docs\`)
- Connects to Claude Desktop
- Allows Claude to search, list, and analyze your notes

---

## Current Status

✅ **MCP Server:** Created at `C:\mcp-servers\obsidian-vault\server.js`  
✅ **Server Code:** Tested and working  
✅ **Claude Config:** Updated at `$env:APPDATA\Claude\claude_desktop_config.json`  
✅ **Vault:** Ready with 5 initial documents  

---

## Step 1: Verify Claude Desktop Version

Claude Desktop must support MCP. Check:

1. **Open Claude Desktop**
2. **Click menu** (⋮) → **About Claude**
3. **Look for version** (should be recent, 2024+)

If you have an older version, update from: https://claude.ai/download

---

## Step 2: Verify MCP Server is Running

Open PowerShell and test:

```powershell
# Test if server starts without errors
node "C:\mcp-servers\obsidian-vault\server.js"

# You should see in the output:
# "Obsidian Vault MCP Server started"

# Stop it with Ctrl+C
```

✅ If you see that message, server is working!

---

## Step 3: Verify Claude Config

Open the config file:
```powershell
notepad "$env:APPDATA\Claude\claude_desktop_config.json"
```

It should contain:
```json
{
  "mcpServers": {
    "obsidian-vault": {
      "command": "node",
      "args": ["C:\\mcp-servers\\obsidian-vault\\server.js"]
    }
  },
  ...other settings...
}
```

**Important:**
- `args` must be an **array** with square brackets: `["path"]`
- Path uses double backslashes: `C:\\mcp-servers\\...`
- Save the file after editing

---

## Step 4: Restart Claude Desktop (Complete Restart)

**This is critical!** MCP requires a full restart:

```powershell
# Kill all Claude processes
Get-Process claude* -ErrorAction SilentlyContinue | Stop-Process -Force

# Wait for it to fully close
Start-Sleep -Seconds 3

# Verify it's closed (should show nothing)
Get-Process claude* -ErrorAction SilentlyContinue

# Now open Claude Desktop
Start-Process "C:\Users\vipin.kelembeth\AppData\Local\Programs\Claude\Claude.exe"
```

**Wait 5-10 seconds for Claude Desktop to fully load**

---

## Step 5: Test MCP Connection

### In Claude Desktop, try one of these commands:

**Test 1: Check if MCP is connected**
```
What MCP connectors do you have available?
```

Expected: Should mention "obsidian-vault" or show available tools

**Test 2: List vault files**
```
I have an Obsidian vault at d:\Fun Project\docs\
Can you list the markdown files there?
```

**Test 3: Search vault**
```
Search my Obsidian vault for "user story"
```

**Test 4: Get vault structure**
```
Show me the structure of my Obsidian vault at d:\Fun Project\docs\
```

---

## Troubleshooting

### Issue: "MCP Server Disconnected"

**Fix:**
1. Close Claude Desktop completely
2. Kill node process: `Get-Process node | Stop-Process -Force`
3. Wait 3 seconds
4. Open Claude Desktop again

### Issue: "Server not responding"

**Check:**
```powershell
# Manually test server
node "C:\mcp-servers\obsidian-vault\server.js"

# Should print: "Obsidian Vault MCP Server started"
```

If it crashes, check error message.

### Issue: Claude doesn't see vault files

**Check:**
1. Vault path exists: `Test-Path "d:\Fun Project\docs"`
2. Files exist: `Get-ChildItem "d:\Fun Project\docs" -Recurse -Filter "*.md"`
3. Server has read permission on vault folder

---

## How It Works

```
You (Claude Desktop)
    ↓
Claude AI
    ↓
Asks MCP Server
    ↓
MCP reads vault files
    ↓
Returns results to Claude
    ↓
Claude answers your question
```

---

## Available MCP Tools (Once Connected)

### 1. `search_vault`
Search your notes for keywords

```
Search my vault for "authentication"
```

### 2. `list_user_stories`
List all user stories

```
List all user stories in my vault
```

### 3. `get_vault_structure`
Show folder structure

```
Show me my vault structure
```

---

## Next: Add More Documentation

Create files to enhance your vault:

**User Stories:**
- `02-User-Stories/US-003-TakeQuiz.md`
- `02-User-Stories/US-004-ViewRecommendations.md`
- `02-User-Stories/US-005-AssignCounselor.md`

**API Endpoints:**
- `03-API-Endpoints/API-POST-Login.md`
- `03-API-Endpoints/API-GET-Courses.md`

**Database:**
- `04-Database/DB-Users-Table.md`
- `04-Database/DB-Relationships.md`

Then ask Claude:
```
Show me all API endpoints in my vault
```

---

## Quick Test Script

Run this to verify everything:

```powershell
Write-Host "MCP Setup Verification" -ForegroundColor Cyan

# 1. Check server file
if (Test-Path "C:\mcp-servers\obsidian-vault\server.js") {
  Write-Host "✓ Server file exists" -ForegroundColor Green
} else {
  Write-Host "✗ Server file missing" -ForegroundColor Red
}

# 2. Check vault
if (Test-Path "d:\Fun Project\docs") {
  $files = Get-ChildItem "d:\Fun Project\docs" -Recurse -Filter "*.md" | Measure-Object
  Write-Host "✓ Vault exists with $($files.Count) markdown files" -ForegroundColor Green
} else {
  Write-Host "✗ Vault missing" -ForegroundColor Red
}

# 3. Check config
if (Test-Path "$env:APPDATA\Claude\claude_desktop_config.json") {
  $config = Get-Content "$env:APPDATA\Claude\claude_desktop_config.json" | ConvertFrom-Json
  if ($config.mcpServers.PSObject.Properties['obsidian-vault']) {
    Write-Host "✓ Claude config has obsidian-vault" -ForegroundColor Green
  } else {
    Write-Host "✗ obsidian-vault not in config" -ForegroundColor Red
  }
} else {
  Write-Host "✗ Claude config missing" -ForegroundColor Red
}

# 4. Test server startup
Write-Host "Testing server startup..." -ForegroundColor Yellow
$proc = Start-Process -FilePath "node" `
  -ArgumentList "C:\mcp-servers\obsidian-vault\server.js" `
  -NoNewWindow -PassThru `
  -RedirectStandardError "C:\mcp-test-error.log"

Start-Sleep -Seconds 2

if ($proc.HasExited) {
  Write-Host "✗ Server failed to start" -ForegroundColor Red
  Get-Content "C:\mcp-test-error.log" | Select-Object -First 5
} else {
  Write-Host "✓ Server started successfully" -ForegroundColor Green
  Stop-Process -Id $proc.Id -Force
}

Write-Host ""
Write-Host "All checks complete! Ready to use MCP." -ForegroundColor Green
```

---

## Summary

| Component | Status | Next Step |
|-----------|--------|-----------|
| MCP Server | ✅ Working | Restart Claude Desktop |
| Vault | ✅ Ready | (auto) |
| Config | ✅ Set | (auto) |
| Claude Desktop | ? | Restart with config |

---

**Next Action:** 
1. Close Claude Desktop completely
2. Reopen it
3. Test commands above
4. Report what happens!

---

Created: 2026-06-09
