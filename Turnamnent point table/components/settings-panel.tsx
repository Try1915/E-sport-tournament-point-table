"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Settings, Trophy, Target, RotateCcw, Save, AlertTriangle, Shield, Eye, EyeOff } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { TournamentSettings } from "@/app/page"

interface SettingsPanelProps {
  settings: TournamentSettings
  onUpdateSettings: (settings: TournamentSettings) => void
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

const presetConfigurations = {
  bgms: {
    name: "BGMS Official",
    placementPoints: defaultPlacementPoints,
    killPoints: 1,
    qualificationCutoff: 8,
  },
  pmco: {
    name: "PMCO Style",
    placementPoints: {
      1: 20,
      2: 15,
      3: 12,
      4: 10,
      5: 8,
      6: 6,
      7: 4,
      8: 2,
      9: 0,
      10: 0,
      11: 0,
      12: 0,
      13: 0,
      14: 0,
      15: 0,
      16: 0,
    },
    killPoints: 1,
    qualificationCutoff: 6,
  },
  custom: {
    name: "Custom",
    placementPoints: defaultPlacementPoints,
    killPoints: 1,
    qualificationCutoff: 8,
  },
}

export function SettingsPanel({ settings, onUpdateSettings }: SettingsPanelProps) {
  const [localSettings, setLocalSettings] = useState<TournamentSettings>(settings)
  const [hasChanges, setHasChanges] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState<string>("custom")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState("")

  const updateLocalSettings = (updates: Partial<TournamentSettings>) => {
    const newSettings = { ...localSettings, ...updates }
    setLocalSettings(newSettings)
    setHasChanges(true)
  }

  const updatePlacementPoints = (rank: number, points: number) => {
    const newPlacementPoints = { ...localSettings.placementPoints, [rank]: points }
    updateLocalSettings({ placementPoints: newPlacementPoints })
  }

  const applyPreset = (presetKey: string) => {
    if (presetKey in presetConfigurations) {
      const preset = presetConfigurations[presetKey as keyof typeof presetConfigurations]
      setLocalSettings({
        placementPoints: { ...preset.placementPoints },
        killPoints: preset.killPoints,
        qualificationCutoff: preset.qualificationCutoff,
      })
      setSelectedPreset(presetKey)
      setHasChanges(true)
    }
  }

  const saveSettings = () => {
    onUpdateSettings(localSettings)
    setHasChanges(false)
  }

  const resetToDefaults = () => {
    if (confirm("Are you sure you want to reset all settings to BGMS defaults? This cannot be undone.")) {
      const defaultSettings = presetConfigurations.bgms
      setLocalSettings({
        placementPoints: { ...defaultSettings.placementPoints },
        killPoints: defaultSettings.killPoints,
        qualificationCutoff: defaultSettings.qualificationCutoff,
      })
      setSelectedPreset("bgms")
      setHasChanges(true)
    }
  }

  const handlePasswordChange = () => {
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match!")
      return
    }

    if (newPassword.length < 4) {
      alert("Password must be at least 4 characters long!")
      return
    }

    const existingPassword = localStorage.getItem("bgms-admin-password") || "admin123"
    if (currentPassword !== existingPassword) {
      alert("Current password is incorrect!")
      return
    }

    localStorage.setItem("bgms-admin-password", newPassword)
    setNewPassword("")
    setConfirmPassword("")
    setCurrentPassword("")
    alert("Admin password updated successfully!")
  }

  const totalPossiblePoints = Math.max(...Object.values(localSettings.placementPoints)) + 20 * localSettings.killPoints

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-gaming">
            <Shield className="h-5 w-5" />
            Admin Security
          </CardTitle>
          <CardDescription>Change your admin panel password</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => setShowPassword(!showPassword)} className="gap-2">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showPassword ? "Hide" : "Show"} Passwords
            </Button>
            <Button
              onClick={handlePasswordChange}
              disabled={!currentPassword || !newPassword || !confirmPassword}
              className="gap-2"
            >
              <Shield className="h-4 w-4" />
              Update Password
            </Button>
          </div>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Default password is "admin123". Change it to secure your tournament data.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 font-gaming">
                <Settings className="h-5 w-5" />
                Tournament Settings
              </CardTitle>
              <CardDescription>Customize point system and qualification rules</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={resetToDefaults} className="gap-2 bg-transparent">
                <RotateCcw className="h-4 w-4" />
                Reset to Defaults
              </Button>
              <Button onClick={saveSettings} disabled={!hasChanges} className="gap-2">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {hasChanges && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                You have unsaved changes. Click "Save Changes" to apply them to the tournament.
              </AlertDescription>
            </Alert>
          )}

          {/* Preset Configurations */}
          <div className="space-y-3">
            <Label>Configuration Presets</Label>
            <div className="grid gap-2 md:grid-cols-3">
              {Object.entries(presetConfigurations).map(([key, preset]) => (
                <Button
                  key={key}
                  variant={selectedPreset === key ? "default" : "outline"}
                  onClick={() => applyPreset(key)}
                  className="justify-start"
                >
                  {preset.name}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Qualification Settings */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              <h3 className="font-semibold">Qualification Settings</h3>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="qualification-cutoff">Teams that Qualify</Label>
                <Select
                  value={localSettings.qualificationCutoff.toString()}
                  onValueChange={(value) => updateLocalSettings({ qualificationCutoff: Number.parseInt(value) })}
                >
                  <SelectTrigger id="qualification-cutoff">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">Top 4 Teams</SelectItem>
                    <SelectItem value="6">Top 6 Teams</SelectItem>
                    <SelectItem value="8">Top 8 Teams</SelectItem>
                    <SelectItem value="12">Top 12 Teams</SelectItem>
                    <SelectItem value="16">All Teams (No Elimination)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="kill-points">Points per Kill</Label>
                <Input
                  id="kill-points"
                  type="number"
                  min="0"
                  max="5"
                  value={localSettings.killPoints}
                  onChange={(e) => updateLocalSettings({ killPoints: Number.parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Placement Points */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-accent" />
              <h3 className="font-semibold">Placement Points</h3>
            </div>

            <div className="grid gap-3 md:grid-cols-4">
              {Array.from({ length: 16 }, (_, i) => i + 1).map((rank) => (
                <div key={rank} className="space-y-2">
                  <Label htmlFor={`rank-${rank}`} className="text-sm">
                    Rank #{rank}
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id={`rank-${rank}`}
                      type="number"
                      min="0"
                      max="25"
                      value={localSettings.placementPoints[rank] || 0}
                      onChange={(e) => updatePlacementPoints(rank, Number.parseInt(e.target.value) || 0)}
                      className="text-center"
                    />
                    {rank <= 3 && (
                      <Badge variant={rank === 1 ? "default" : "secondary"} className="text-xs">
                        {rank === 1 ? "Winner" : `Top ${rank}`}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Settings Summary */}
          <div className="space-y-4">
            <h3 className="font-semibold">Current Configuration Summary</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="bg-muted/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Qualification</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Teams that qualify:</span>
                    <Badge variant="default">{localSettings.qualificationCutoff}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Points per kill:</span>
                    <Badge variant="secondary">{localSettings.killPoints}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-muted/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Point Distribution</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Winner points:</span>
                    <Badge variant="default">{localSettings.placementPoints[1]}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Last place with points:</span>
                    <Badge variant="secondary">
                      #
                      {Object.entries(localSettings.placementPoints)
                        .filter(([_, points]) => points > 0)
                        .pop()?.[0] || "None"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Max possible (1st + 20 kills):</span>
                    <Badge variant="outline">{totalPossiblePoints}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Reference</CardTitle>
          <CardDescription>Current point values at a glance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold mb-3">Placement Points</h4>
              <div className="space-y-1">
                {Object.entries(localSettings.placementPoints)
                  .filter(([_, points]) => points > 0)
                  .map(([rank, points]) => (
                    <div key={rank} className="flex justify-between text-sm">
                      <span>#{rank}</span>
                      <span className="font-medium">{points} pts</span>
                    </div>
                  ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Examples</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>1st place, 5 kills:</span>
                  <span className="font-medium">
                    {localSettings.placementPoints[1] + 5 * localSettings.killPoints} pts
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>3rd place, 3 kills:</span>
                  <span className="font-medium">
                    {localSettings.placementPoints[3] + 3 * localSettings.killPoints} pts
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>8th place, 1 kill:</span>
                  <span className="font-medium">
                    {localSettings.placementPoints[8] + 1 * localSettings.killPoints} pts
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>16th place, 0 kills:</span>
                  <span className="font-medium">{localSettings.placementPoints[16]} pts</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
