<?php

namespace App\Repositories;

use App\Models\Task;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface TaskRepository
{
    /** @param array<string, mixed> $filters */
    public function paginateForUser(User $user, array $filters, int $perPage): LengthAwarePaginator;

    /** @param array<string, mixed> $data */
    public function create(array $data): Task;

    /** @param array<string, mixed> $data */
    public function update(Task $task, array $data): Task;
}

