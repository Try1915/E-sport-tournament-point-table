import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Users, Target } from "lucide-react"
import type { Team } from "@/app/page"

interface TeamsViewerProps {
  teams: Team[]
}

export function TeamsViewer({ teams }: TeamsViewerProps) {
  const qualifiedTeams = teams.filter((team) => team.qualified)
  const nonQualifiedTeams = teams.filter((team) => !team.qualified)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-gaming text-balance">Tournament Teams</h2>
          <p className="text-muted-foreground">
            {teams.length} teams participating • {qualifiedTeams.length} qualified
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="default" className="gap-1">
            <Trophy className="h-3 w-3" />
            {qualifiedTeams.length} Qualified
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <Target className="h-3 w-3" />
            {nonQualifiedTeams.length} Competing
          </Badge>
        </div>
      </div>

      {teams.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Teams Yet</h3>
            <p className="text-muted-foreground text-center">
              Teams will appear here once they are added by tournament admins.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams
            .sort((a, b) => b.totalPoints - a.totalPoints)
            .map((team, index) => (
              <Card key={team.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {team.logo && (
                        <img
                          src={team.logo || "/placeholder.svg"}
                          alt={`${team.name} logo`}
                          className="w-8 h-8 rounded object-cover"
                        />
                      )}
                      <div>
                        <CardTitle className="text-lg">{team.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">Rank #{index + 1}</p>
                      </div>
                    </div>
                    <Badge
                      variant={team.qualified ? "default" : "secondary"}
                      className={
                        team.qualified
                          ? "bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-100 dark:border-green-800"
                          : "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800"
                      }
                    >
                      {team.qualified ? "Qualified" : "Competing"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Total Points</span>
                      <span className="font-semibold">{team.totalPoints}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Matches Played</span>
                      <span className="font-semibold">{team.matches.length}</span>
                    </div>
                    {team.matches.length > 0 && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Avg Points</span>
                        <span className="font-semibold">{(team.totalPoints / team.matches.length).toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      )}
    </div>
  )
}
