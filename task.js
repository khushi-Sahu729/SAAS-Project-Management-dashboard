document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // STATE MANAGEMENT
  // ==========================================
  let tasks = [
    {
      id: 1,
      title: 'Setup WebSocket SSL Handshake',
      project: 'Core Microservices Gateway',
      assignee: 'Alex Vance',
      priority: 'High Priority',
      status: 'In Progress'
    },
    {
      id: 2,
      title: 'Encrypt DB Partition Namespace Tables',
      project: 'Security & Air-Gap Engine',
      assignee: 'Sarah Jenkins',
      priority: 'High Priority',
      status: 'To Do'
    },
    {
      id: 3,
      title: 'Configure FIDO2 WebAuthn Callbacks',
      project: 'Identity Access Layer',
      assignee: 'Marcus Klein',
      priority: 'Medium Priority',
      status: 'Under Review'
    },
    {
      id: 4,
      title: 'Sub-millisecond Latency Benchmark Sweep',
      project: 'Telemetry Core',
      assignee: 'Alex Vance',
      priority: 'Low Priority',
      status: 'Completed'
    }
  ];

  // DOM Elements - Drop Zones
  const zones = {
    'To Do': document.getElementById('zone-todo'),
    'In Progress': document.getElementById('zone-inprogress'),
    'Under Review': document.getElementById('zone-underreview'),
    'Completed': document.getElementById('zone-completed')
  };

  // DOM Elements - Badges & Stats
  const badges = {
    'To Do': document.getElementById('badge-todo'),
    'In Progress': document.getElementById('badge-inprogress'),
    'Under Review': document.getElementById('badge-underreview'),
    'Completed': document.getElementById('badge-completed')
  };

  const statTotal = document.getElementById('statTotalTasks');
  const statInProgress = document.getElementById('statInProgressTasks');
  const statCompleted = document.getElementById('statCompletedTasks');
  const statHighPriority = document.getElementById('statHighPriorityTasks');
  const sidebarTaskBadge = document.getElementById('sidebarTaskCountBadge');
  const taskSearchInput = document.getElementById('taskSearchInput');

  // DOM Elements - Modal & Form
  const modal = document.getElementById('taskModal');
  const openModalBtn = document.getElementById('openTaskModalBtn');
  const sidebarAddTaskBtn = document.getElementById('sidebarAddTaskBtn');
  const closeModalBtn = document.getElementById('closeTaskModalBtn');
  const cancelModalBtn = document.getElementById('cancelTaskModalBtn');
  const createTaskForm = document.getElementById('createTaskForm');

  // Mobile Drawer Elements
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const sidebar = document.getElementById('appSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');

  // ==========================================
  // MOBILE DRAWER TOGGLE
  // ==========================================
  if (mobileBtn && sidebar && backdrop) {
    const toggleSidebar = () => {
      sidebar.classList.toggle('open');
      backdrop.classList.toggle('active');
    };
    mobileBtn.addEventListener('click', toggleSidebar);
    backdrop.addEventListener('click', toggleSidebar);
  }

  // ==========================================
  // MODAL CONTROLS
  // ==========================================
  const openModal = () => modal.classList.add('active');
  const closeModal = () => {
    modal.classList.remove('active');
    createTaskForm.reset();
  };

  openModalBtn?.addEventListener('click', openModal);
  sidebarAddTaskBtn?.addEventListener('click', openModal);
  closeModalBtn?.addEventListener('click', closeModal);
  cancelModalBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // ==========================================
  // CREATE NEW TASK
  // ==========================================
  createTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('inputTaskTitle').value.trim();
    const project = document.getElementById('inputTaskProject').value.trim() || 'General Workspace';
    const assignee = document.getElementById('inputTaskAssignee').value.trim() || 'Alex Vance';
    const priority = document.getElementById('inputTaskPriority').value;
    const status = document.getElementById('inputTaskStatus').value;

    const newTask = {
      id: Date.now(),
      title,
      project,
      assignee,
      priority,
      status
    };

    tasks.push(newTask);
    closeModal();
    renderBoard(taskSearchInput ? taskSearchInput.value : '');
  });

  // ==========================================
  // DELETE TASK (EVENT DELEGATION FIX)
  // ==========================================
  document.getElementById('kanbanBoardGrid').addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('[data-action="delete-task"]');
    if (!deleteBtn) return;

    // Prevent drag and parent events from canceling click
    e.stopPropagation();
    e.preventDefault();

    const taskId = parseInt(deleteBtn.getAttribute('data-task-id'), 10);
    if (!isNaN(taskId)) {
      tasks = tasks.filter(t => t.id !== taskId);
      renderBoard(taskSearchInput ? taskSearchInput.value : '');
    }
  });

  // ==========================================
  // RENDER BOARD WITH 3D INTERACTIVITY
  // ==========================================
  function renderBoard(searchQuery = '') {
    // Clear dropzones
    Object.values(zones).forEach(z => {
      if (z) z.innerHTML = '';
    });

    const statusCounts = {
      'To Do': 0,
      'In Progress': 0,
      'Under Review': 0,
      'Completed': 0
    };

    // Filter tasks
    const query = searchQuery.toLowerCase().trim();
    const filteredTasks = tasks.filter(t =>
      t.title.toLowerCase().includes(query) ||
      t.project.toLowerCase().includes(query) ||
      t.assignee.toLowerCase().includes(query)
    );

    // Build Cards
    filteredTasks.forEach(task => {
      const zone = zones[task.status];
      if (zone) {
        statusCounts[task.status]++;

        const priorityClass = task.priority.includes('High') ? 'high' :
                              task.priority.includes('Medium') ? 'medium' : 'low';

        const card = document.createElement('div');
        card.className = 'task-card-3d';
        card.setAttribute('draggable', 'true');
        card.setAttribute('data-id', task.id);

        card.innerHTML = `
          <div class="card-top-meta">
            <span class="card-proj-pill">${task.project}</span>
            <span class="priority-tag ${priorityClass}">${task.priority}</span>
          </div>
          <h4 class="card-task-title">${task.title}</h4>
          <div class="card-bottom-meta">
            <span class="card-assignee"><i class="fa-regular fa-user"></i> ${task.assignee}</span>
            <button type="button" class="btn-delete-card" data-action="delete-task" data-task-id="${task.id}" title="Delete Task">
              <i class="fa-regular fa-trash-can"></i> Delete
            </button>
          </div>
        `;

        // 3D Tilt Physics on hover
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          card.style.transform = `perspective(800px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateY(-4px) translateZ(8px)`;
        });

        card.addEventListener('mouseleave', () => {
          card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px) translateZ(0px)';
        });

        // Drag handlers
        card.addEventListener('dragstart', (e) => {
          if (e.target.closest('[data-action="delete-task"]')) {
            e.preventDefault();
            return;
          }
          e.dataTransfer.setData('text/plain', task.id);
          card.classList.add('is-dragging');
        });

        card.addEventListener('dragend', () => {
          card.classList.remove('is-dragging');
        });

        zone.appendChild(card);
      }
    });

    // Update column counters
    Object.entries(badges).forEach(([status, badgeEl]) => {
      if (badgeEl) badgeEl.textContent = statusCounts[status] || 0;
    });

    // Update global 3D stats
    const totalCount = tasks.length;
    if (statTotal) statTotal.textContent = totalCount;
    if (sidebarTaskBadge) sidebarTaskBadge.textContent = totalCount;
    if (statInProgress) statInProgress.textContent = tasks.filter(t => t.status === 'In Progress').length;
    if (statCompleted) statCompleted.textContent = tasks.filter(t => t.status === 'Completed').length;
    if (statHighPriority) statHighPriority.textContent = tasks.filter(t => t.priority.includes('High')).length;
  }

  // ==========================================
  // ATTACH DRAG & DROP ZONE LISTENERS
  // ==========================================
  document.querySelectorAll('.kanban-col-3d').forEach(col => {
    const dropzone = col.querySelector('.kanban-dropzone');
    const targetStatus = col.getAttribute('data-col-status');

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-active');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('drag-active');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-active');

      const taskId = parseInt(e.dataTransfer.getData('text/plain'), 10);
      const task = tasks.find(t => t.id === taskId);

      if (task && task.status !== targetStatus) {
        task.status = targetStatus;
        renderBoard(taskSearchInput ? taskSearchInput.value : '');
      }
    });
  });

  // Search Filter Handler
  taskSearchInput?.addEventListener('input', (e) => {
    renderBoard(e.target.value);
  });

  // Initial Render
  renderBoard();
});