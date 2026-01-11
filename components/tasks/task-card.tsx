"use client"

import { useState } from "react"
import type { Task } from "@/lib/db"
import { updateTaskStatus, deleteTask } from "@/app/actions/tasks"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EditTaskDialog } from "./edit-task-dialog"
import { DeleteTaskDialog } from "./delete-task-dialog"
import { toast } from "sonner"
import { MoreHorizontal, Pencil, Trash2, Calendar, Tag } from "lucide-react"

const statusColors = {
  todo: "bg-muted text-muted-foreground",
  in_progress: "bg-primary/10 text-primary",
  done: "bg-success/10 text-success",
}

const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
}

const priorityColors = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-warning/10 text-warning",
  high: "bg-destructive/10 text-destructive",
}

export function TaskCard({ task }: { task: Task }) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusToggle = async () => {
    setIsUpdating(true)
    const newStatus = task.status === "done" ? "todo" : "done"
    const result = await updateTaskStatus(task.id, newStatus)
    if (result.success) {
      toast.success(newStatus === "done" ? "Task completed!" : "Task reopened")
    }
    setIsUpdating(false)
  }

  const handleDelete = async () => {
    const result = await deleteTask(task.id)
    if (result.success) {
      toast.success("Task deleted")
      setDeleteOpen(false)
    }
  }

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "done"

  return (
    <>
      <Card className={`transition-all ${task.status === "done" ? "opacity-60" : ""}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <Checkbox
              checked={task.status === "done"}
              onCheckedChange={handleStatusToggle}
              disabled={isUpdating}
              className="mt-1"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className={`font-medium ${task.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditOpen(true)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setDeleteOpen(true)} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-3">
                <Badge variant="secondary" className={priorityColors[task.priority]}>
                  {task.priority}
                </Badge>
                <Badge variant="secondary" className={statusColors[task.status]}>
                  {statusLabels[task.status]}
                </Badge>

                {task.due_date && (
                  <div
                    className={`flex items-center gap-1 text-xs ${isOverdue ? "text-destructive" : "text-muted-foreground"}`}
                  >
                    <Calendar className="h-3 w-3" />
                    {new Date(task.due_date).toLocaleDateString()}
                    {isOverdue && <span className="font-medium">(Overdue)</span>}
                  </div>
                )}

                {task.tags && task.tags.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Tag className="h-3 w-3 text-muted-foreground" />
                    {task.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {task.tags.length > 3 && (
                      <span className="text-xs text-muted-foreground">+{task.tags.length - 3}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <EditTaskDialog task={task} open={editOpen} onOpenChange={setEditOpen} />
      <DeleteTaskDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={handleDelete} />
    </>
  )
}
