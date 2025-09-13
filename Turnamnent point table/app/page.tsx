"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Users, Calculator, Moon, Sun, Shield } from "lucide-react"
import { useTheme } from "next-themes"
import { Leaderboard } from "@/components/leaderboard"
import { MatchCalculator } from "@/components/match-calculator"
import { TeamsViewer } from "@/components/teams-viewer"
import Link from "next/link"

export interface Team {
  id: string
  name: string
  logo?: string
  totalPoints: number
  matches: Match[]
  qualified: boolean
}

export interface Match {
  id: string
  rank: number
  kills: number
  points: number
  timestamp: number
}

export interface TournamentSettings {
  placementPoints: { [key: number]: number }
  killPoints: number
  qualificationCutoff: number
}

const defaultPlacementPoints = {
  1: 15,
  2: 12,
  3: 10,
  4: 8,
  5: 6,
  6: 4,
  7: 2,
  8: 1,
  9: 0,
  10: 0,
  11: 0,
  12: 0,
  13: 0,
  14: 0,
  15: 0,
  16: 0,
}

const defaultSettings: TournamentSettings = {
  placementPoints: defaultPlacementPoints,
  killPoints: 1,
  qualificationCutoff: 8,
}

export default function UserPanel() {
  const [teams, setTeams] = useState<Team[]>([])
  const [settings, setSettings] = useState<TournamentSettings>(defaultSettings)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    const savedTeams = localStorage.getItem("bgms-teams")
    const savedSettings = localStorage.getItem("bgms-settings")

    if (savedTeams) {
      setTeams(JSON.parse(savedTeams))
    }
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Trophy className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-gaming text-balance">BGMS Tournament</h1>
                <p className="text-sm text-muted-foreground">Live Leaderboard & Points Calculator</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="gap-1">
                <Users className="h-3 w-3" />
                {teams.length} Teams
              </Badge>
              <Link href="/admin">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 bg-background border-border text-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  <Shield className="h-4 w-4" />
                  Admin Panel
                </Button>
              </Link>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="bg-background border-border text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="leaderboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-slate-100 dark:bg-slate-800">
            <TabsTrigger
              value="leaderboard"
              className="gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-600 dark:data-[state=active]:bg-slate-900 dark:data-[state=active]:text-slate-100 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <Trophy className="h-4 w-4" />
              Leaderboard
            </TabsTrigger>
            <TabsTrigger
              value="teams"
              className="gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-600 dark:data-[state=active]:bg-slate-900 dark:data-[state=active]:text-slate-100 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <Users className="h-4 w-4" />
              Teams
            </TabsTrigger>
            <TabsTrigger
              value="calculator"
              className="gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm text-slate-600 dark:data-[state=active]:bg-slate-900 dark:data-[state=active]:text-slate-100 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <Calculator className="h-4 w-4" />
              Calculator
            </TabsTrigger>
          </TabsList>

          <TabsContent value="leaderboard">
            <Leaderboard teams={teams} settings={settings} />
          </TabsContent>

          <TabsContent value="teams">
            <TeamsViewer teams={teams} />
          </TabsContent>

          <TabsContent value="calculator">
            <MatchCalculator teams={teams} settings={settings} />
          </TabsContent>
        </Tabs>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted rounded-lg text-sm text-muted-foreground">
            <Calculator className="h-4 w-4" />
            Use the calculator to preview match points. Official results are managed by tournament admins.
          </div>
        </div>
      </main>
    </div>
  )
}
