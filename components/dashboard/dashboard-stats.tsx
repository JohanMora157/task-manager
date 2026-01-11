import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ListTodo, Clock, AlertTriangle, CheckCircle } from "lucide-react"

interface DashboardStatsProps {
  total: number
  dueToday: number
  overdue: number
  completed: number
}

export function DashboardStats({ total, dueToday, overdue, completed }: DashboardStatsProps) {
  const stats = [
    {
      title: "Total Tasks",
      value: total,
      icon: ListTodo,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Due Today",
      value: dueToday,
      icon: Clock,
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      title: "Overdue",
      value: overdue,
      icon: AlertTriangle,
      color: "text-destructive",
      bg: "bg-destructive/10",
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle,
      color: "text-success",
      bg: "bg-success/10",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <div className={`h-8 w-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
