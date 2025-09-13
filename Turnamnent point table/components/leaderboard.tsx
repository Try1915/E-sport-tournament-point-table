"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Trophy, Medal, Target, History, RotateCcw, Download, Crown, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Team, TournamentSettings } from "@/app/page"

interface LeaderboardProps {
  teams: Team[]
  settings: TournamentSettings
  onResetTournament?: () => void
}

export function Leaderboard({ teams, settings, onResetTournament }: LeaderboardProps) {
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)

  // Sort teams by total points (descending)
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints
    }
    // Tiebreaker: team with more matches played ranks lower
    return a.matches.length - b.matches.length
  })

  // Update qualification status based on current rankings
  const teamsWithRanks = sortedTeams.map((team, index) => ({
    ...team,
    rank: index + 1,
    qualified: index + 1 <= settings.qualificationCutoff && team.totalPoints > 0,
  }))

  const qualifiedTeams = teamsWithRanks.filter((team) => team.qualified)
  const nonQualifiedTeams = teamsWithRanks.filter((team) => !team.qualified)

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-4 w-4 text-yellow-500" />
    if (rank === 2) return <Medal className="h-4 w-4 text-gray-400" />
    if (rank === 3) return <Medal className="h-4 w-4 text-amber-600" />
    return <span className="text-sm font-bold text-foreground">#{rank}</span>
  }

  const getRankBadgeVariant = (rank: number, qualified: boolean) => {
    if (!qualified) return "outline"
    if (rank === 1) return "default"
    if (rank <= 3) return "secondary"
    return "outline"
  }

  const exportToCSV = () => {
    const headers = ["Rank", "Team", "Total Points", "Matches Played", "Avg Points", "Qualified"]
    const rows = teamsWithRanks.map((team) => [
      team.rank,
      team.name,
      team.totalPoints,
      team.matches.length,
      team.matches.length > 0 ? (team.totalPoints / team.matches.length).toFixed(1) : "0.0",
      team.qualified ? "Yes" : "No",
    ])

    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `bgms-leaderboard-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Tournament Leaderboard
              </CardTitle>
              <CardDescription>Top {settings.qualificationCutoff} teams qualify for the next stage</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={exportToCSV}
                className="gap-2 bg-transparent"
                disabled={teams.length === 0}
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              {onResetTournament && (
                <Button variant="outline" onClick={onResetTournament} className="gap-2 text-destructive bg-transparent">
                  <RotateCcw className="h-4 w-4" />
                  Reset Tournament
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {teams.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No teams have been added yet. Go to the Teams tab to add teams and start tracking points.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-6">
              {/* Qualified Teams */}
              {qualifiedTeams.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="h-4 w-4 text-primary" />
                    <h3 className="font-semibold">Qualified Teams</h3>
                    <Badge variant="default">{qualifiedTeams.length}</Badge>
                  </div>
                  <div className="rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">Rank</TableHead>
                          <TableHead>Team</TableHead>
                          <TableHead className="text-center">Matches</TableHead>
                          <TableHead className="text-center text-foreground font-semibold">Avg Points</TableHead>
                          <TableHead className="text-right text-foreground font-semibold">Total Points</TableHead>
                          <TableHead className="w-20"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {qualifiedTeams.map((team) => (
                          <TableRow key={team.id} className="hover:bg-muted/50">
                            <TableCell>
                              <div className="flex items-center gap-2">{getRankIcon(team.rank)}</div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{team.name}</span>
                                <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white">
                                  Qualified
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{team.matches.length}</TableCell>
                            <TableCell className="text-center">
                              {team.matches.length > 0 ? (team.totalPoints / team.matches.length).toFixed(1) : "0.0"}
                            </TableCell>
                            <TableCell className="text-right font-bold">{team.totalPoints}</TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-1"
                                    onClick={() => setSelectedTeam(team)}
                                  >
                                    <History className="h-3 w-3" />
                                    History
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>{team.name} - Match History</DialogTitle>
                                    <DialogDescription>Detailed breakdown of all matches played</DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    {team.matches.length === 0 ? (
                                      <p className="text-center text-muted-foreground py-8">No matches played yet</p>
                                    ) : (
                                      <Table>
                                        <TableHeader>
                                          <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Rank</TableHead>
                                            <TableHead>Kills</TableHead>
                                            <TableHead>Points</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {team.matches
                                            .sort((a, b) => b.timestamp - a.timestamp)
                                            .map((match) => (
                                              <TableRow key={match.id}>
                                                <TableCell className="text-sm">{formatDate(match.timestamp)}</TableCell>
                                                <TableCell>
                                                  <Badge variant="outline">#{match.rank}</Badge>
                                                </TableCell>
                                                <TableCell>{match.kills}</TableCell>
                                                <TableCell className="font-medium">{match.points}</TableCell>
                                              </TableRow>
                                            ))}
                                        </TableBody>
                                      </Table>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {/* Non-Qualified Teams */}
              {nonQualifiedTeams.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold text-muted-foreground">Not Qualified</h3>
                    <Badge variant="outline">{nonQualifiedTeams.length}</Badge>
                  </div>
                  <div className="rounded-lg border opacity-75">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">Rank</TableHead>
                          <TableHead>Team</TableHead>
                          <TableHead className="text-center">Matches</TableHead>
                          <TableHead className="text-center text-foreground font-semibold">Avg Points</TableHead>
                          <TableHead className="text-right text-foreground font-semibold">Total Points</TableHead>
                          <TableHead className="w-20"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {nonQualifiedTeams.map((team) => (
                          <TableRow key={team.id} className="hover:bg-muted/50">
                            <TableCell>
                              <div className="flex items-center gap-2">{getRankIcon(team.rank)}</div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-muted-foreground">{team.name}</span>
                                <Badge
                                  variant="outline"
                                  className="border-red-300 text-red-700 dark:border-red-700 dark:text-red-300"
                                >
                                  Not Qualified
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{team.matches.length}</TableCell>
                            <TableCell className="text-center">
                              {team.matches.length > 0 ? (team.totalPoints / team.matches.length).toFixed(1) : "0.0"}
                            </TableCell>
                            <TableCell className="text-right font-bold">{team.totalPoints}</TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-1"
                                    onClick={() => setSelectedTeam(team)}
                                  >
                                    <History className="h-3 w-3" />
                                    History
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>{team.name} - Match History</DialogTitle>
                                    <DialogDescription>Detailed breakdown of all matches played</DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    {team.matches.length === 0 ? (
                                      <p className="text-center text-muted-foreground py-8">No matches played yet</p>
                                    ) : (
                                      <Table>
                                        <TableHeader>
                                          <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Rank</TableHead>
                                            <TableHead>Kills</TableHead>
                                            <TableHead>Points</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {team.matches
                                            .sort((a, b) => b.timestamp - a.timestamp)
                                            .map((match) => (
                                              <TableRow key={match.id}>
                                                <TableCell className="text-sm">{formatDate(match.timestamp)}</TableCell>
                                                <TableCell>
                                                  <Badge variant="outline">#{match.rank}</Badge>
                                                </TableCell>
                                                <TableCell>{match.kills}</TableCell>
                                                <TableCell className="font-medium">{match.points}</TableCell>
                                              </TableRow>
                                            ))}
                                        </TableBody>
                                      </Table>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tournament Stats */}
      {teams.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Teams</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teams.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Qualified Teams</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{qualifiedTeams.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Matches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teams.reduce((sum, team) => sum + team.matches.length, 0)}</div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
