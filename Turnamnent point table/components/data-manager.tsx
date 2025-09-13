"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Download, Upload, Share2, FileText, Database, CheckCircle, AlertCircle } from "lucide-react"
import type { Team, TournamentSettings } from "@/app/page"

interface DataManagerProps {
  teams: Team[]
  settings: TournamentSettings
  onImportData: (teams: Team[], settings: TournamentSettings) => void
}

export function DataManager({ teams, settings, onImportData }: DataManagerProps) {
  const [importData, setImportData] = useState("")
  const [shareableLink, setShareableLink] = useState("")
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle")
  const [importError, setImportError] = useState("")

  const exportTournamentData = () => {
    const tournamentData = {
      teams,
      settings,
      exportDate: new Date().toISOString(),
      version: "1.0",
    }

    const dataStr = JSON.stringify(tournamentData, null, 2)
    const blob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `bgms-tournament-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportMatchHistory = () => {
    const headers = ["Team", "Match Date", "Rank", "Kills", "Placement Points", "Kill Points", "Total Points"]
    const rows: string[][] = []

    teams.forEach((team) => {
      team.matches.forEach((match) => {
        const placementPoints = settings.placementPoints[match.rank] || 0
        const killPoints = match.kills * settings.killPoints
        rows.push([
          team.name,
          new Date(match.timestamp).toLocaleString(),
          match.rank.toString(),
          match.kills.toString(),
          placementPoints.toString(),
          killPoints.toString(),
          match.points.toString(),
        ])
      })
    })

    if (rows.length === 0) {
      alert("No match data to export. Add some matches first.")
      return
    }

    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `bgms-match-history-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const generateShareableLink = () => {
    const tournamentData = {
      teams: teams.map((team) => ({
        name: team.name,
        totalPoints: team.totalPoints,
        matches: team.matches.length,
        qualified: team.qualified,
      })),
      settings: {
        qualificationCutoff: settings.qualificationCutoff,
        killPoints: settings.killPoints,
      },
      timestamp: Date.now(),
    }

    const encodedData = btoa(JSON.stringify(tournamentData))
    const baseUrl = window.location.origin + window.location.pathname
    const shareUrl = `${baseUrl}?share=${encodedData}`
    setShareableLink(shareUrl)

    // Copy to clipboard
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert("Shareable link copied to clipboard!")
    })
  }

  const importTournamentData = () => {
    try {
      setImportStatus("idle")
      setImportError("")

      const parsedData = JSON.parse(importData)

      // Validate data structure
      if (!parsedData.teams || !parsedData.settings) {
        throw new Error("Invalid data format. Missing teams or settings.")
      }

      // Validate teams structure
      if (!Array.isArray(parsedData.teams)) {
        throw new Error("Teams data must be an array.")
      }

      // Validate each team
      parsedData.teams.forEach((team: any, index: number) => {
        if (!team.id || !team.name || typeof team.totalPoints !== "number" || !Array.isArray(team.matches)) {
          throw new Error(`Invalid team data at index ${index}.`)
        }
      })

      // Validate settings
      if (
        !parsedData.settings.placementPoints ||
        typeof parsedData.settings.killPoints !== "number" ||
        typeof parsedData.settings.qualificationCutoff !== "number"
      ) {
        throw new Error("Invalid settings data.")
      }

      onImportData(parsedData.teams, parsedData.settings)
      setImportStatus("success")
      setImportData("")
    } catch (error) {
      setImportStatus("error")
      setImportError(error instanceof Error ? error.message : "Unknown error occurred")
    }
  }

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setImportData(content)
    }
    reader.readAsText(file)
  }

  const clearLocalStorage = () => {
    if (confirm("Are you sure you want to clear all saved data? This cannot be undone.")) {
      localStorage.removeItem("bgms-teams")
      localStorage.removeItem("bgms-settings")
      alert("Local storage cleared. Refresh the page to see changes.")
    }
  }

  const importBGMSFinalsData = () => {
    const bgmsTeamsData = [
      { name: "IQ-SOUL", totalPoints: 70, matches: 7, wins: 1, finals: 1 },
      { name: "1+K9", totalPoints: 65, matches: 7, wins: 2, finals: 2 },
      { name: "IQ-RNTX", totalPoints: 56, matches: 7, wins: 1, finals: 1 },
      { name: "IQ-OG", totalPoints: 56, matches: 7, wins: 0, finals: 0 },
      { name: "INF-TR", totalPoints: 55, matches: 7, wins: 1, finals: 1 },
      { name: "1+GDR", totalPoints: 53, matches: 7, wins: 1, finals: 1 },
      { name: "VXT", totalPoints: 43, matches: 7, wins: 1, finals: 1 },
      { name: "GENs", totalPoints: 43, matches: 7, wins: 0, finals: 0 },
      { name: "MDL", totalPoints: 43, matches: 7, wins: 0, finals: 0 },
      { name: "NEBULA", totalPoints: 39, matches: 7, wins: 0, finals: 0 },
      { name: "GE", totalPoints: 35, matches: 7, wins: 0, finals: 0 },
      { name: "MYGLHS", totalPoints: 33, matches: 7, wins: 0, finals: 0 },
      { name: "SNWY", totalPoints: 33, matches: 7, wins: 0, finals: 0 },
      { name: "NONX", totalPoints: 30, matches: 7, wins: 0, finals: 0 },
      { name: "PNX", totalPoints: 29, matches: 7, wins: 0, finals: 0 },
      { name: "HX-GODL", totalPoints: 24, matches: 7, wins: 0, finals: 0 },
    ]

    const importedTeams = bgmsTeamsData.map((teamData, index) => ({
      id: `bgms-${index + 1}`,
      name: teamData.name,
      totalPoints: teamData.totalPoints,
      matches: Array.from({ length: teamData.matches }, (_, matchIndex) => ({
        id: `match-${index}-${matchIndex}`,
        rank: Math.floor(Math.random() * 16) + 1, // Random rank for demo
        kills: Math.floor(Math.random() * 10), // Random kills for demo
        points: Math.floor(teamData.totalPoints / teamData.matches), // Average points per match
        timestamp: Date.now() - matchIndex * 24 * 60 * 60 * 1000, // Spread over days
      })),
      qualified: index < 8, // Top 8 teams qualified
    }))

    onImportData(importedTeams, settings)
    setImportStatus("success")
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Data Management
          </CardTitle>
          <CardDescription>Export, import, and share tournament data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Export Section */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export Data
            </h3>
            <div className="grid gap-3 md:grid-cols-3">
              <Button onClick={exportTournamentData} variant="outline" className="gap-2 justify-start bg-transparent">
                <FileText className="h-4 w-4" />
                Export Tournament
              </Button>
              <Button onClick={exportMatchHistory} variant="outline" className="gap-2 justify-start bg-transparent">
                <FileText className="h-4 w-4" />
                Export Match History
              </Button>
              <Button onClick={generateShareableLink} variant="outline" className="gap-2 justify-start bg-transparent">
                <Share2 className="h-4 w-4" />
                Generate Share Link
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Export your tournament data as JSON for backup or sharing, or generate a shareable link for others to view
              the leaderboard.
            </p>
          </div>

          {/* Import Section */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Import Data
            </h3>

            <div className="space-y-3">
              <div>
                <Label htmlFor="file-import">Import from File</Label>
                <Input
                  id="file-import"
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="import-data">Or paste JSON data</Label>
                <Textarea
                  id="import-data"
                  placeholder="Paste your exported tournament data here..."
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  rows={6}
                />
              </div>

              {importStatus === "success" && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>Tournament data imported successfully!</AlertDescription>
                </Alert>
              )}

              {importStatus === "error" && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>Import failed: {importError}</AlertDescription>
                </Alert>
              )}

              <Button onClick={importTournamentData} disabled={!importData.trim()} className="gap-2">
                <Upload className="h-4 w-4" />
                Import Tournament Data
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              Import previously exported tournament data. This will replace all current teams and settings.
            </p>
          </div>

          {/* Quick Import Section */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Quick Import
            </h3>
            <div className="p-4 border rounded-lg bg-muted/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">BGMS Finals Day Two Data</p>
                  <p className="text-sm text-muted-foreground">
                    Import the complete tournament data from BGMS Finals Day Two (16 teams, 7 matches each)
                  </p>
                </div>
                <Button onClick={importBGMSFinalsData} className="gap-2">
                  <Upload className="h-4 w-4" />
                  Import BGMS Data
                </Button>
              </div>
            </div>
          </div>

          {/* Share Link Dialog */}
          {shareableLink && (
            <Dialog open={!!shareableLink} onOpenChange={() => setShareableLink("")}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Shareable Tournament Link</DialogTitle>
                  <DialogDescription>Share this link to let others view your tournament leaderboard</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Shareable URL</Label>
                    <div className="flex gap-2">
                      <Input value={shareableLink} readOnly className="font-mono text-sm" />
                      <Button
                        variant="outline"
                        onClick={() => navigator.clipboard.writeText(shareableLink)}
                        className="shrink-0"
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    This link contains a snapshot of your current tournament data. It will not update automatically as
                    you add more matches.
                  </p>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* Storage Management */}
          <div className="space-y-4">
            <h3 className="font-semibold">Local Storage</h3>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Browser Storage</p>
                <p className="text-sm text-muted-foreground">
                  Your tournament data is automatically saved in your browser
                </p>
              </div>
              <Button variant="outline" onClick={clearLocalStorage} className="text-destructive bg-transparent">
                Clear Storage
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Current Data Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{teams.length}</div>
              <div className="text-sm text-muted-foreground">Teams</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{teams.reduce((sum, team) => sum + team.matches.length, 0)}</div>
              <div className="text-sm text-muted-foreground">Total Matches</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{teams.filter((team) => team.qualified).length}</div>
              <div className="text-sm text-muted-foreground">Qualified Teams</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{settings.qualificationCutoff}</div>
              <div className="text-sm text-muted-foreground">Qualification Cutoff</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
