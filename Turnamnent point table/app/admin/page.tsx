"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trophy,
  Users,
  Calculator,
  Settings,
  Moon,
  Sun,
  Database,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { useTheme } from "next-themes";
import { TeamManager } from "@/components/team-manager";
import { MatchCalculator } from "@/components/match-calculator";
import { Leaderboard } from "@/components/leaderboard";
import { SettingsPanel } from "@/components/settings-panel";
import { DataManager } from "@/components/data-manager";
import Link from "next/link";
import { useRouter } from "next/navigation";

import type { Team, Match, TournamentSettings } from "../page";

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
};

const defaultSettings: TournamentSettings = {
  placementPoints: defaultPlacementPoints,
  killPoints: 1,
  qualificationCutoff: 8,
};

export default function AdminPanel() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [settings, setSettings] = useState<TournamentSettings>(defaultSettings);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    const savedAuth = localStorage.getItem("bgms-admin-auth");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      const savedTeams = localStorage.getItem("bgms-teams");
      const savedSettings = localStorage.getItem("bgms-settings");

      if (savedTeams) {
        setTeams(JSON.parse(savedTeams));
      }
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem("bgms-teams", JSON.stringify(teams));
    }
  }, [teams, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem("bgms-settings", JSON.stringify(settings));
    }
  }, [settings, isAuthenticated]);

  const handleLogin = () => {
    const customPassword = localStorage.getItem("bgms-admin-password");
    const validPassword = customPassword || "admin123";

    if (password === validPassword) {
      setIsAuthenticated(true);
      localStorage.setItem("bgms-admin-auth", "true");
      setPassword("");
    } else {
      alert("Invalid password");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("bgms-admin-auth");
    router.push("/");
  };

  const addTeam = (name: string, logo?: string) => {
    const newTeam: Team = {
      id: Date.now().toString(),
      name,
      logo,
      totalPoints: 0,
      matches: [],
      qualified: false,
    };
    setTeams((prev) => [...prev, newTeam]);
  };

  const updateTeam = (teamId: string, updates: Partial<Team>) => {
    setTeams((prev) =>
      prev.map((team) => (team.id === teamId ? { ...team, ...updates } : team))
    );
  };

  const deleteTeam = (teamId: string) => {
    setTeams((prev) => prev.filter((team) => team.id !== teamId));
  };

  const addMatch = (teamId: string, match: Omit<Match, "id">) => {
    const newMatch: Match = {
      ...match,
      id: Date.now().toString(),
    };

    setTeams((prev) =>
      prev.map((team) => {
        if (team.id === teamId) {
          const updatedMatches = [...team.matches, newMatch];
          const totalPoints = updatedMatches.reduce(
            (sum, m) => sum + m.points,
            0
          );
          return {
            ...team,
            matches: updatedMatches,
            totalPoints,
            qualified:
              totalPoints > 0 &&
              getTeamRank(team.id, prev) <= settings.qualificationCutoff,
          };
        }
        return team;
      })
    );
  };

  const getTeamRank = (teamId: string, teamsList: Team[]) => {
    const sortedTeams = [...teamsList].sort(
      (a, b) => b.totalPoints - a.totalPoints
    );
    return sortedTeams.findIndex((team) => team.id === teamId) + 1;
  };

  const resetTournament = () => {
    if (
      confirm(
        "Are you sure you want to reset the entire tournament? This will delete all teams and matches."
      )
    ) {
      setTeams([]);
      localStorage.removeItem("bgms-teams");
    }
  };

  const handleImportData = (
    importedTeams: Team[],
    importedSettings: TournamentSettings
  ) => {
    setTeams(importedTeams);
    setSettings(importedSettings);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-card p-8 rounded-lg border shadow-lg">
            <div className="text-center mb-6">
              <div className="p-3 bg-primary/10 rounded-lg inline-block mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-2xl font-gaming">Admin Access</h1>
              <p className="text-muted-foreground">
                Enter password to access admin panel
              </p>
            </div>
            <div className="space-y-4">
              <input
                type="password"
                placeholder="Admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleLogin()}
                className="w-full px-3 py-2 border rounded-md bg-background"
              />
              <Button onClick={handleLogin} className="w-full">
                Login
              </Button>
              <Link href="/">
                <Button
                  variant="outline"
                  className="w-full gap-2 bg-transparent"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Tournament
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-gaming text-balance">
                  BGMS Admin Panel
                </h1>
                <p className="text-sm text-muted-foreground">
                  Tournament Management Dashboard
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="gap-1">
                <Users className="h-3 w-3" />
                {teams.length} Teams
              </Badge>
              <Link href="/">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 bg-transparent"
                >
                  <ArrowLeft className="h-4 w-4" />
                  User View
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2 bg-transparent"
              >
                <Shield className="h-4 w-4" />
                Logout
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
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
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="leaderboard" className="gap-2">
              <Trophy className="h-4 w-4" />
              Leaderboard
            </TabsTrigger>
            <TabsTrigger value="teams" className="gap-2">
              <Users className="h-4 w-4" />
              Teams
            </TabsTrigger>
            <TabsTrigger value="calculator" className="gap-2">
              <Calculator className="h-4 w-4" />
              Calculator
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="data" className="gap-2">
              <Database className="h-4 w-4" />
              Data
            </TabsTrigger>
          </TabsList>

          <TabsContent value="leaderboard">
            <Leaderboard
              teams={teams}
              settings={settings}
              onResetTournament={resetTournament}
            />
          </TabsContent>

          <TabsContent value="teams">
            <TeamManager
              teams={teams}
              onAddTeam={addTeam}
              onUpdateTeam={updateTeam}
              onDeleteTeam={deleteTeam}
            />
          </TabsContent>

          <TabsContent value="calculator">
            <MatchCalculator
              teams={teams}
              settings={settings}
              onAddMatch={addMatch}
            />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsPanel settings={settings} onUpdateSettings={setSettings} />
          </TabsContent>

          <TabsContent value="data">
            <DataManager
              teams={teams}
              settings={settings}
              onImportData={handleImportData}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
