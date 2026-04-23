<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Repositories\TaskRepository;
use App\Services\TaskService;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function __construct(
        private readonly TaskRepository $tasks,
        private readonly TaskService $taskService,
    ) {
    }

    public function index(Request $request)
    {
        $this->authorize('viewAny', Task::class);

        $filters = $request->validate([
            'status' => ['nullable', 'string'],
            'project_id' => ['nullable', 'integer'],
            'assignee_id' => ['nullable', 'integer'],
            'q' => ['nullable', 'string'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = (int) ($filters['per_page'] ?? 15);

        $paginator = $this->tasks->paginateForUser($request->user(), $filters, $perPage);

        return TaskResource::collection($paginator);
    }

    public function store(StoreTaskRequest $request)
    {
        $data = $request->validated();
        $data['reporter_id'] = $request->user()->id;
        $data['status'] = $data['status'] ?? Task::STATUS_TODO;

        $task = $this->taskService->create($data);

        $task->load(['project', 'assignee', 'reporter']);

        return (new TaskResource($task))->response()->setStatusCode(201);
    }

    public function update(UpdateTaskRequest $request, Task $task)
    {
        $data = $request->validated();

        $task = $this->taskService->update($task, $data);
        $task->load(['project', 'assignee', 'reporter']);

        return new TaskResource($task);
    }

    public function destroy(Request $request, Task $task)
    {
        $this->authorize('delete', $task);

        $task->delete();

        return response()->noContent();
    }
}

