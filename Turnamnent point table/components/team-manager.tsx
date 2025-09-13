"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, Edit2, Trash2, Users, Trophy, Target } from "lucide-react"
import type { Team } from "@/app/page"

interface TeamManagerProps {
  teams: Team[]
  onAddTeam: (name: string, logo?: string) => void
  onUpdateTeam: (team: Team) => void
  onDeleteTeam: (teamId: string) => void
}

export function TeamManager({ teams, onAddTeam, onUpdateTeam, onDeleteTeam }: TeamManagerProps) {
  const [newTeamName, setNewTeamName] = useState("")
  const [newTeamLogo, setNewTeamLogo] = useState("")
  const [editingTeam, setEditingTeam] = useState<Team | null>(null)
  const [editName, setEditName] = useState("")
  const [editLogo, setEditLogo] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  const handleAddTeam = () => {
    if (newTeamName.trim()) {
      onAddTeam(newTeamName.trim(), newTeamLogo.trim() || undefined)
      setNewTeamName("")
      setNewTeamLogo("")
      setIsAddDialogOpen(false)
    }
  }

  const handleEditTeam = () => {
    if (editingTeam && editName.trim()) {
      const updatedTeam = {
        ...editingTeam,
        name: editName.trim(),
        logo: editLogo.trim() || undefined,
      }
      onUpdateTeam(updatedTeam)
      setEditingTeam(null)
      setEditName("")
      setEditLogo("")
      setIsEditDialogOpen(false)
    }
  }

  const handleDeleteTeam = (team: Team) => {
    if (confirm(`Are you sure you want to delete "${team.name}"? This will remove all their match data.`)) {
      onDeleteTeam(team.id)
    }
  }

  const startEditTeam = (team: Team) => {
    setEditingTeam(team)
    setEditName(team.name)
    setEditLogo(team.logo || "")
    setIsEditDialogOpen(true)
  }

  const generateDefaultTeamName = () => {
    const existingNumbers = teams
      .map((team) => team.name.match(/^Team (\d+)$/))
      .filter((match) => match)
      .map((match) => Number.parseInt(match![1]))

    let nextNumber = 1
    while (existingNumbers.includes(nextNumber)) {
      nextNumber++
    }

    return `Team ${nextNumber}`
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 font-gaming">
                <Users className="h-5 w-5" />
                Team Management
              </CardTitle>
              <CardDescription>Add, edit, and manage tournament teams</CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Team
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Team</DialogTitle>
                  <DialogDescription>Enter team details. Logo URL is optional.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="team-name">Team Name</Label>
                    <Input
                      id="team-name"
                      placeholder={generateDefaultTeamName()}
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddTeam()}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="team-logo">Team Logo URL (Optional)</Label>
                    <Input
                      id="team-logo"
                      placeholder="https://example.com/logo.png"
                      value={newTeamLogo}
                      onChange={(e) => setNewTeamLogo(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddTeam}>Add Team</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {teams.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No teams yet</h3>
              <p className="text-muted-foreground mb-4">Add your first team to start tracking tournament points</p>
              <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add First Team
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {teams.map((team) => (
                <Card key={team.id} className="relative group hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {team.logo && (
                            <img
                              src={team.logo || "/placeholder.svg"}
                              alt={`${team.name} logo`}
                              className="w-5 h-5 rounded object-cover flex-shrink-0"
                              onError={(e) => {
                                e.currentTarget.style.display = "none"
                              }}
                            />
                          )}
                          <CardTitle className="text-lg truncate font-gaming">{team.name}</CardTitle>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={team.qualified ? "default" : "secondary"} className="text-xs">
                            {team.qualified ? (
                              <>
                                <Trophy className="h-3 w-3 mr-1" />
                                Qualified
                              </>
                            ) : (
                              <>
                                <Target className="h-3 w-3 mr-1" />
                                Not Qualified
                              </>
                            )}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEditTeam(team)}>
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDeleteTeam(team)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Total Points</span>
                        <span className="font-bold text-lg">{team.totalPoints}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Matches Played</span>
                        <span className="font-medium">{team.matches.length}</span>
                      </div>
                      {team.matches.length > 0 && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Avg Points/Match</span>
                          <span className="font-medium">{(team.totalPoints / team.matches.length).toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Team Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Team</DialogTitle>
            <DialogDescription>Update team details. Match history will be preserved.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-team-name">Team Name</Label>
              <Input
                id="edit-team-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleEditTeam()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-team-logo">Team Logo URL (Optional)</Label>
              <Input
                id="edit-team-logo"
                placeholder="https://example.com/logo.png"
                value={editLogo}
                onChange={(e) => setEditLogo(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditTeam}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
