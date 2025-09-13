"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calculator, Trophy, Target, Plus, AlertCircle, Shield } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Team, TournamentSettings } from "@/app/page"

interface MatchCalculatorProps {
  teams: Team[]
  settings: TournamentSettings
  onAddMatch?: (teamId: string, match: { rank: number; kills: number; points: number; timestamp: number }) => void
}

export function MatchCalculator({ teams, settings, onAddMatch }: MatchCalculatorProps) {
  const [selectedTeamId, setSelectedTeamId] = useState<string>("")
  const [rank, setRank] = useState<string>("")
  const [kills, setKills] = useState<string>("")

  const calculatePoints = (rank: number, kills: number): number => {
    const placementPoints = settings.placementPoints[rank] || 0
    const killPoints = kills * settings.killPoints
    return placementPoints + killPoints
  }

  const selectedTeam = teams.find((team) => team.id === selectedTeamId)
  const rankNum = Number.parseInt(rank) || 0
  const killsNum = Number.parseInt(kills) || 0
  const totalPoints = rankNum > 0 ? calculatePoints(rankNum, killsNum) : 0
  const placementPoints = rankNum > 0 ? settings.placementPoints[rankNum] || 0 : 0
  const killPointsTotal = killsNum * settings.killPoints

  const handleAddMatch = () => {
    if (!selectedTeamId || !rank || rankNum < 1 || rankNum > 16) {
      return
    }

    onAddMatch?.(selectedTeamId, {
      rank: rankNum,
      kills: killsNum,
      points: totalPoints,
      timestamp: Date.now(),
    })

    // Reset form
    setRank("")
    setKills("")
  }

  const getRankColor = (rank: number): string => {
    if (rank === 1) return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300"
    if (rank <= 3) return "bg-orange-500/20 text-orange-700 dark:text-orange-300"
    if (rank <= 8) return "bg-green-500/20 text-green-700 dark:text-green-300"
    return "bg-gray-500/20 text-gray-700 dark:text-gray-300"
  }

  const getRankLabel = (rank: number): string => {
    if (rank === 1) return "Winner!"
    if (rank <= 3) return "Top 3"
    if (rank <= 8) return "Points"
    return "No Points"
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Match Points Calculator
          </CardTitle>
          <CardDescription>Calculate points for individual matches using BGMS rules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {teams.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                You need to add teams first before calculating match points. Go to the Teams tab to get started.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="team-select">Select Team</Label>
                  <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
                    <SelectTrigger id="team-select">
                      <SelectValue placeholder="Choose a team" />
                    </SelectTrigger>
                    <SelectContent>
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          <div className="flex items-center justify-between w-full">
                            <span>{team.name}</span>
                            <Badge variant="outline" className="ml-2">
                              {team.totalPoints} pts
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rank-select">Final Rank (1-16)</Label>
                  <Select value={rank} onValueChange={setRank}>
                    <SelectTrigger id="rank-select">
                      <SelectValue placeholder="Select rank" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 16 }, (_, i) => i + 1).map((rankOption) => (
                        <SelectItem key={rankOption} value={rankOption.toString()}>
                          <div className="flex items-center justify-between w-full">
                            <span>#{rankOption}</span>
                            <div className="flex items-center gap-2">
                              <Badge className={getRankColor(rankOption)}>{getRankLabel(rankOption)}</Badge>
                              <span className="text-sm text-muted-foreground">
                                {settings.placementPoints[rankOption] || 0} pts
                              </span>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="kills-input">Kills/Finishes</Label>
                <Input
                  id="kills-input"
                  type="number"
                  min="0"
                  max="20"
                  placeholder="Enter number of kills"
                  value={kills}
                  onChange={(e) => setKills(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">Each kill/finish = {settings.killPoints} point</p>
              </div>

              {rankNum > 0 && (
                <Card className="bg-muted/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Points Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Trophy className="h-4 w-4 text-primary" />
                        <span>Placement Points (Rank #{rankNum})</span>
                      </div>
                      <Badge variant="secondary">{placementPoints} pts</Badge>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-accent" />
                        <span>
                          Kill Points ({killsNum} × {settings.killPoints})
                        </span>
                      </div>
                      <Badge variant="secondary">{killPointsTotal} pts</Badge>
                    </div>

                    <Separator />

                    <div className="flex justify-between items-center font-semibold">
                      <span>Total Match Points</span>
                      <Badge className="text-base px-3 py-1">{totalPoints} pts</Badge>
                    </div>

                    {selectedTeam && (
                      <div className="pt-2 text-sm text-muted-foreground">
                        {selectedTeam.name} would have {selectedTeam.totalPoints + totalPoints} total points
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {onAddMatch ? (
                <Button
                  onClick={handleAddMatch}
                  disabled={!selectedTeamId || !rank || rankNum < 1 || rankNum > 16}
                  className="w-full gap-2"
                  size="lg"
                >
                  <Plus className="h-4 w-4" />
                  Add Match Result
                </Button>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">
                      <Shield className="h-4 w-4 inline mr-1" />
                      Calculator mode - Admin login required to add official results
                    </p>
                  </div>
                  <Button disabled className="w-full gap-2 bg-transparent" size="lg" variant="outline">
                    <Calculator className="h-4 w-4" />
                    Points Calculated: {totalPoints} pts
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* BGMS Scoring Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">BGMS Scoring Reference</CardTitle>
          <CardDescription>Official BGMI Masters Series point system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Trophy className="h-4 w-4" />
                Placement Points
              </h4>
              <div className="space-y-2">
                {Object.entries(settings.placementPoints)
                  .filter(([_, points]) => points > 0)
                  .map(([rank, points]) => (
                    <div key={rank} className="flex justify-between items-center text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getRankColor(Number.parseInt(rank))}`}>
                        #{rank}
                      </span>
                      <span>{points} points</span>
                    </div>
                  ))}
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span className="px-2 py-1 rounded text-xs bg-gray-500/20">#9-16</span>
                  <span>0 points</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Kill Points
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span>Per Kill/Finish</span>
                  <Badge variant="outline">{settings.killPoints} point</Badge>
                </div>
                <p className="text-xs text-muted-foreground">No limit on kill points per match</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
