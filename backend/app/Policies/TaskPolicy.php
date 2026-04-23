<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class TaskPolicy
{
    use HandlesAuthorization;

    public function before(User $user, string $ability): bool|null
    {
        if ($user->role === User::ROLE_ADMIN) {
            return true;
        }

        return null;
    }

    public function viewAny(User $user): bool
    {
        // non-admins can list tasks, but result set is scoped in repository
        return true;
    }

    public function view(User $user, Task $task): bool
    {
        return $this->isProjectMember($user, $task->project_id);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [User::ROLE_MANAGER, User::ROLE_MEMBER], true);
    }

    public function update(User $user, Task $task): bool
    {
        if ($user->role === User::ROLE_MANAGER && $this->isProjectMember($user, $task->project_id)) {
            return true;
        }

        // members can update tasks they reported or are assigned
        return $task->reporter_id === $user->id || $task->assignee_id === $user->id;
    }

    public function delete(User $user, Task $task): bool
    {
        if ($user->role === User::ROLE_MANAGER && $this->isProjectMember($user, $task->project_id)) {
            return true;
        }

        return $task->reporter_id === $user->id;
    }

    private function isProjectMember(User $user, int $projectId): bool
    {
        return $user->projects()->where('projects.id', $projectId)->exists();
    }
}

