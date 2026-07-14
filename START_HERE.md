# 🚀 FutureCourse + Obsidian + MCP — START HERE

## What's Been Set Up (Just Now) ✅

```
d:\Fun Project\
├── docs\                          ← Your Obsidian Vault (READY)
│   ├── README.md                  ← Vault intro
│   ├── .obsidian\vault.json       ← Obsidian config
│   ├── mcp-server\                ← MCP Server (Node.js)
│   │   ├── package.json
│   │   └── server.js
│   ├── 00-Overview\
│   │   └── Project-Overview.md    ← Project summary
│   ├── 02-User-Stories\
│   │   ├── US-001-UserRegistration.md
│   │   └── US-002-UserAuth.md
│   └── 07-Decisions\
│       └── Decision-UseJWT.md
├── SETUP_CHECKLIST.md             ← Your checklist (START HERE)
├── OBSIDIAN_SETUP.md              ← Detailed guide
└── claude_desktop_config.json     ← Claude config file
```

---

## What You Need to Do (4 Simple Steps)

### Step 1️⃣: Install Obsidian (5 min)
```powershell
winget install Obsidian.Obsidian
```

### Step 2️⃣: Install Node.js (if not already installed) (5 min)
```powershell
winget install OpenJS.NodeJS
```

### Step 3️⃣: Install MCP Server Dependencies (2 min)
```powershell
cd "d:\Fun Project\docs\mcp-server"
npm install
```

### Step 4️⃣: Configure Claude & Restart (3 min)
```powershell
Copy-Item "d:\Fun Project\claude_desktop_config.json" `
  "$env:APPDATA\Claude\claude_desktop_config.json" -Force
```
Then **close and restart Claude Desktop**.

---

## Test It (2 minutes)

Once Claude Desktop restarts, open it and type:

```
Can you list all the user stories in my Obsidian vault?
```

**Expected:** Claude shows you:
- US-001-UserRegistration.md
- US-002-UserAuth.md
- Plus other notes

---

## Total Time: 20 Minutes ⏱️

| Step | Time |
|------|------|
| Install Obsidian | 5 min |
| Install Node.js | 5 min |
| Install MCP deps | 2 min |
| Configure Claude | 3 min |
| Test it | 2 min |
| **Total** | **~20 min** |

---

## What You Get After Setup

### In Obsidian (Local App)
```
✅ Browse all your notes with beautiful formatting
✅ Click [[links]] to jump between connected notes
✅ See graph view of how notes relate
✅ Search across all documentation
✅ Full-text search + tag filtering
```

### In Claude Desktop
```
✅ Ask Claude about your system
✅ Claude reads from your Obsidian vault automatically
✅ Claude can search and summarize your notes
✅ No copy-paste needed
```

**Example Questions:**
```
"List all user stories marked as complete"
"What are our architecture decisions?"
"Show me deployment notes for Quiz feature"
"Find all notes related to authentication"
"Summarize the US-002 user story"
```

---

## Next: Write More Documentation

Once everything works, add more notes:

```
02-User-Stories/
  ├── US-003-TakeQuiz.md
  ├── US-004-ViewRecommendations.md
  └── US-005-AssignCounselor.md

03-API-Endpoints/
  ├── API-POST-Login.md
  ├── API-POST-Register.md
  └── API-POST-SubmitQuiz.md

04-Database/
  ├── DB-Users-Table.md
  ├── DB-QuizResult-Table.md
  └── DB-Relationships.md
```

Claude can then answer questions like:
```
"What API endpoints do we have?"
"Show me the database schema"
"Which features are in progress?"
```

---

## Folder Breakdown

### 00-Overview/
Project summary, roles, quick reference

### 02-User-Stories/
What needs to be built (acceptance criteria, deployment notes)

### 03-API-Endpoints/
Backend endpoints (request/response specs)

### 04-Database/
Schema, migrations, relationships

### 05-Components/
React components (props, behavior)

### 06-DevOps/
Deployment, infrastructure, monitoring

### 07-Decisions/
Why we chose certain technologies

### 08-Bugs-Fixed/
Issues found and how we fixed them

---

## FAQ

**Q: Can I share this with my team?**  
A: Yes! Push the `docs/` folder to GitHub. Team can clone and set up the same vault.

**Q: Do I have to use Obsidian?**  
A: No. The notes are just markdown files. You can edit them in VS Code. Obsidian is just prettier + linking.

**Q: What if I don't want MCP?**  
A: Claude Code can still read the notes with the `Read` tool. MCP is optional.

**Q: Can Claude edit my notes?**  
A: The MCP server is read-only (for safety). To edit, use Obsidian or VS Code.

**Q: How do I update notes?**  
A: Edit in Obsidian or any text editor. Save → Claude sees the changes.

---

## Files to Read

| File | Purpose | Time |
|------|---------|------|
| [SETUP_CHECKLIST.md](SETUP_CHECKLIST.md) | Step-by-step (your guide) | 2 min |
| [OBSIDIAN_SETUP.md](OBSIDIAN_SETUP.md) | Detailed explanations | 10 min |
| [docs/README.md](docs/README.md) | Vault intro | 1 min |

---

## Quick Links

- **Obsidian Download:** https://obsidian.md/download
- **Node.js Download:** https://nodejs.org
- **MCP Docs:** https://modelcontextprotocol.io

---

## Troubleshooting

**Issue: "npm: command not found"**
- Node.js not installed. Run: `winget install OpenJS.NodeJS`

**Issue: "MCP server won't start"**
- Dependencies not installed. Run: `cd d:\Fun Project\docs\mcp-server && npm install`

**Issue: Claude can't see notes**
- Restart Claude Desktop after copying the config file

**Issue: Obsidian won't open vault**
- Check path: `d:\Fun Project\docs` exists with markdown files

More help in [OBSIDIAN_SETUP.md](OBSIDIAN_SETUP.md) (Troubleshooting section)

---

## You're Ready!

👉 **Next Step:** Read [SETUP_CHECKLIST.md](SETUP_CHECKLIST.md) and follow the 4 steps.

**Estimated Time:** 20 minutes  
**Difficulty:** Very Easy (all pre-configured)  
**Questions?** See [OBSIDIAN_SETUP.md](OBSIDIAN_SETUP.md)

---

**Created:** 2026-06-09  
**Project:** FutureCourse (Edu-Carrier)  
**Status:** Ready to set up 🚀
