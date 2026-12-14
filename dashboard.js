document.addEventListener('DOMContentLoaded', () => {
  // Session & Tenant Initializer
  const tenantDomain = sessionStorage.getItem('tenantDomain') || 'alpha-workspace';
  const welcomeTenant = document.getElementById('welcomeTenantId');
  const sidebarTenant = document.getElementById('sidebarTenantName');
  if (welcomeTenant) welcomeTenant.textContent = tenantDomain;
  if (sidebarTenant) sidebarTenant.textContent = tenantDomain;

  // Application State
  const state = {
    projects: [
      { id: 1, name: 'Core Microservices Gateway', desc: 'Hardware tenant boundary routing', priority: 'High Priority', deadline: '2026-11-15', files: ['architecture-spec.pdf', 'gateway-schema.sql'] }
    ],
    tasks: [
      { id: 101, name: 'SEC-402: Setup WebSocket SSL Handshake', project: 'Core Architecture HSM', assignee: 'Alex Vance', status: 'In Progress', priority: 'High Priority', deadline: '2026-10-16', files: ['handshake-debug.log'] },
      { id: 102, name: 'DB-108: Encrypt DB Schema Tables', project: 'Core Architecture HSM', assignee: 'Sarah Jenkins', status: 'To Do', priority: 'High Priority', deadline: '2026-10-20', files: [] },
      { id: 103, name: 'AUTH-99: FIDO2 Callback Verification', project: 'Core Architecture HSM', assignee: 'Alex Vance', status: 'Completed', priority: 'Medium Priority', deadline: '2026-10-14', files: ['fido2-tokens.json'] }
    ],
    employees: [
      { id: 1, name: 'Alex Vance (You)', email: 'alex@acme.corp', role: 'Operations Director (Admin)', tenantId: '#TENANT-0097-ALPHA', status: 'Active' },
      { id: 2, name: 'Sarah Jenkins', email: 'sarah@acme.corp', role: 'Lead Backend Engineer', tenantId: '#TENANT-0097-ALPHA', status: 'Active' },
      { id: 3, name: 'Marcus Klein', email: 'marcus@acme.corp', role: 'SecOps SRE Architect', tenantId: '#TENANT-0097-ALPHA', status: 'Active' }
    ],
    files: [
      { id: 501, name: 'architecture-spec.pdf', target: 'Project: Core Microservices Gateway', category: 'Project Spec', size: '2.4 MB', date: 'Oct 10, 2026' },
      { id: 502, name: 'gateway-schema.sql', target: 'Project: Core Microservices Gateway', category: 'Database Schema', size: '142 KB', date: 'Oct 11, 2026' },
      { id: 503, name: 'handshake-debug.log', target: 'Task: SEC-402', category: 'Execution Log', size: '89 KB', date: 'Oct 14, 2026' },
      { id: 504, name: 'fido2-tokens.json', target: 'Task: AUTH-99', category: 'Security Payload', size: '14 KB', date: 'Oct 15, 2026' }
    ],
    activityFeed: []
  };

  const pendingDeletion = { type: null, id: null };
  let activeItemFileManager = { type: null, id: null, name: '' };
  let stagedProjectFiles = [];
  let stagedTaskFiles = [];
  let stagedGeneralFiles = [];

  // DOM Elements - Metrics & Counters
  const metricTotalProjects = document.getElementById('metricTotalProjects');
  const metricActiveTasks = document.getElementById('metricActiveTasks');
  const metricCompletedTasks = document.getElementById('metricCompletedTasks');
  const metricTotalEmployees = document.getElementById('metricTotalEmployees');
  const metricTotalFiles = document.getElementById('metricTotalFiles');
  const sidebarProjectBadge = document.getElementById('sidebarProjectBadge');
  const sidebarTaskBadge = document.getElementById('sidebarTaskBadge');
  const sidebarEmployeeBadge = document.getElementById('sidebarEmployeeBadge');
  const sidebarFilesBadge = document.getElementById('sidebarFilesBadge');
  const fileCountPill = document.getElementById('fileCountPill');
  const employeeCountPill = document.getElementById('employeeCountPill');
  const settingQuotaSeats = document.getElementById('settingQuotaSeats');
  const sprintsPill = document.getElementById('sprintsPill');

  // DOM Elements - Containers & Tables
  const emptyProjectState = document.getElementById('emptyProjectState');
  const projectListContainer = document.getElementById('projectListContainer');
  const fullProjectsViewContainer = document.getElementById('fullProjectsViewContainer');
  const taskProjectSelect = document.getElementById('taskProject');
  const uploadAssociateSelect = document.getElementById('uploadAssociateSelect');
  const dashboardEmployeeTable = document.getElementById('dashboardEmployeeTable');
  const dashboardEmployeeTableBody = document.getElementById('dashboardEmployeeTableBody');
  const emptyEmployeeState = document.getElementById('emptyEmployeeState');
  const dashboardFilesTable = document.getElementById('dashboardFilesTable');
  const dashboardFilesTableBody = document.getElementById('dashboardFilesTableBody');
  const emptyFilesState = document.getElementById('emptyFilesState');

  const feedEmptyState = document.getElementById('feedEmptyState');
  const feedStreamContainer = document.getElementById('feedStreamContainer');

  // Modals
  const projectModal = document.getElementById('projectModal');
  const taskModal = document.getElementById('taskModal');
  const employeeModal = document.getElementById('employeeModal');
  const directUploadModal = document.getElementById('directUploadModal');
  const deleteConfirmModal = document.getElementById('deleteConfirmModal');
  const deleteConfirmTitle = document.getElementById('deleteConfirmTitle');
  const deleteConfirmMessage = document.getElementById('deleteConfirmMessage');
  const btnCancelDelete = document.getElementById('btnCancelDelete');
  const btnExecuteDelete = document.getElementById('btnExecuteDelete');

  const itemFilesModal = document.getElementById('itemFilesModal');
  const itemFilesModalTitle = document.getElementById('itemFilesModalTitle');
  const itemExistingFilesList = document.getElementById('itemExistingFilesList');
  const itemDirectFileInput = document.getElementById('itemDirectFileInput');

  const videoRoomModal = document.getElementById('videoRoomModal');
  const videoRoomCallTitle = document.getElementById('videoRoomCallTitle');

  const newProjectForm = document.getElementById('newProjectForm');
  const newTaskForm = document.getElementById('newTaskForm');
  const newEmployeeForm = document.getElementById('newEmployeeForm');
  const directUploadForm = document.getElementById('directUploadForm');

  const projFileInput = document.getElementById('projFileInput');
  const projSelectedFilesList = document.getElementById('projSelectedFilesList');
  const taskFileInput = document.getElementById('taskFileInput');
  const taskSelectedFilesList = document.getElementById('taskSelectedFilesList');
  const generalFileInput = document.getElementById('generalFileInput');
  const generalSelectedFilesList = document.getElementById('generalSelectedFilesList');

  // Modal Open & Close Event Listeners
  document.querySelectorAll('.open-project-modal').forEach(b => b.addEventListener('click', () => {
    stagedProjectFiles = [];
    if (projSelectedFilesList) projSelectedFilesList.innerHTML = '';
    projectModal.classList.add('active');
  }));

  document.querySelectorAll('.open-task-modal').forEach(b => b.addEventListener('click', () => {
    stagedTaskFiles = [];
    if (taskSelectedFilesList) taskSelectedFilesList.innerHTML = '';
    taskModal.classList.add('active');
  }));

  document.getElementById('openEmployeeModalBtn')?.addEventListener('click', () => employeeModal.classList.add('active'));
  document.getElementById('btnDirectUploadFile')?.addEventListener('click', () => openGlobalUploadModal());
  document.getElementById('btnQuickUploadNav')?.addEventListener('click', () => openGlobalUploadModal());

  function openGlobalUploadModal() {
    stagedGeneralFiles = [];
    if (generalSelectedFilesList) generalSelectedFilesList.innerHTML = '';
    populateAssociateDropdown();
    directUploadModal.classList.add('active');
  }

  document.querySelectorAll('.btn-close-modal, .btn-modal-cancel').forEach(b => {
    b.addEventListener('click', () => {
      projectModal.classList.remove('active');
      taskModal.classList.remove('active');
      employeeModal.classList.remove('active');
      directUploadModal.classList.remove('active');
      deleteConfirmModal.classList.remove('active');
      videoRoomModal.classList.remove('active');
      itemFilesModal.classList.remove('active');
    });
  });

  window.addEventListener('click', (e) => {
    if (e.target === projectModal) projectModal.classList.remove('active');
    if (e.target === taskModal) taskModal.classList.remove('active');
    if (e.target === employeeModal) employeeModal.classList.remove('active');
    if (e.target === directUploadModal) directUploadModal.classList.remove('active');
    if (e.target === deleteConfirmModal) deleteConfirmModal.classList.remove('active');
    if (e.target === videoRoomModal) videoRoomModal.classList.remove('active');
    if (e.target === itemFilesModal) itemFilesModal.classList.remove('active');
  });

  // Paperclip File Manager
  window.openItemFilesManager = function(type, id, itemName) {
    activeItemFileManager = { type, id, name: itemName };
    if (itemFilesModalTitle) itemFilesModalTitle.textContent = itemName;
    renderItemFilesList();
    itemFilesModal.classList.add('active');
  };

  function renderItemFilesList() {
    if (!itemExistingFilesList) return;
    const targetQuery = activeItemFileManager.type === 'project'
      ? `Project: ${activeItemFileManager.name}`
      : `Task: ${activeItemFileManager.name.split(':')[0].trim()}`;

    const matchingFiles = state.files.filter(f => f.target.includes(targetQuery) || f.target === targetQuery);

    if (matchingFiles.length === 0) {
      itemExistingFilesList.innerHTML = `
        <div style="text-align: center; padding: 18px; color: #64748b; font-size: 12px;">
          No files attached yet. Drop files above to upload directly.
        </div>
      `;
      return;
    }

    itemExistingFilesList.innerHTML = matchingFiles.map(f => `
      <div class="item-file-row">
        <div class="item-file-left">
          <i class="fa-solid fa-file"></i>
          <div>
            <div class="item-file-name">${f.name}</div>
            <span class="item-file-size">${f.size} &bull; ${f.date}</span>
          </div>
        </div>
        <div class="item-file-actions">
          <button type="button" class="btn-file-row-get" onclick="downloadSimulation('${f.name}')" title="Download">
            <i class="fa-solid fa-download"></i>
          </button>
          <button type="button" class="btn-file-row-delete" onclick="requestDeleteFile(${f.id})" title="Delete File">
            <i class="fa-regular fa-trash-can"></i>
          </button>
        </div>
      </div>
    `).join('');
  }

  itemDirectFileInput?.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const targetLabel = activeItemFileManager.type === 'project'
      ? `Project: ${activeItemFileManager.name}`
      : `Task: ${activeItemFileManager.name.split(':')[0].trim()}`;

    files.forEach(file => {
      const sizeStr = (file.size / 1024 > 1024)
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

      state.files.push({
        id: Date.now() + Math.floor(Math.random() * 100),
        name: file.name,
        target: targetLabel,
        category: 'Direct Upload',
        size: sizeStr,
        date: 'Oct 16, 2026'
      });

      if (activeItemFileManager.type === 'project') {
        const proj = state.projects.find(p => p.id === activeItemFileManager.id);
        if (proj) {
          if (!proj.files) proj.files = [];
          proj.files.push(file.name);
        }
      } else if (activeItemFileManager.type === 'task') {
        const tsk = state.tasks.find(t => t.id === activeItemFileManager.id);
        if (tsk) {
          if (!tsk.files) tsk.files = [];
          tsk.files.push(file.name);
        }
      }
    });

    addActivity(`Attached ${files.length} file(s) to ${targetLabel}`, 'Just now');
    itemDirectFileInput.value = '';
    renderItemFilesList();
    updateAll();
  });

  function handleFileStaging(fileList, stagingArray, displayElement) {
    Array.from(fileList).forEach(file => {
      stagingArray.push({
        name: file.name,
        size: (file.size / 1024 > 1024) ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(file.size / 1024)} KB`
      });
    });
    renderStagedPills(stagingArray, displayElement);
  }

  function renderStagedPills(stagingArray, displayElement) {
    if (!displayElement) return;
    displayElement.innerHTML = stagingArray.map(f => `
      <span class="file-pill">
        <i class="fa-solid fa-file"></i> ${f.name} (${f.size})
      </span>
    `).join('');
  }

  projFileInput?.addEventListener('change', (e) => handleFileStaging(e.target.files, stagedProjectFiles, projSelectedFilesList));
  taskFileInput?.addEventListener('change', (e) => handleFileStaging(e.target.files, stagedTaskFiles, taskSelectedFilesList));
  generalFileInput?.addEventListener('change', (e) => handleFileStaging(e.target.files, stagedGeneralFiles, generalSelectedFilesList));

  function populateAssociateDropdown() {
    if (!uploadAssociateSelect) return;
    let opts = '<option value="General Workspace">General Workspace (Global)</option>';
    state.projects.forEach(p => { opts += `<option value="Project: ${p.name}">Project: ${p.name}</option>`; });
    state.tasks.forEach(t => { opts += `<option value="Task: ${t.name.split(':')[0].trim()}">Task: ${t.name}</option>`; });
    uploadAssociateSelect.innerHTML = opts;
  }

  directUploadForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const target = uploadAssociateSelect ? uploadAssociateSelect.value : 'General Workspace';
    if (stagedGeneralFiles.length === 0 && generalFileInput.files.length > 0) {
      handleFileStaging(generalFileInput.files, stagedGeneralFiles, generalSelectedFilesList);
    }
    stagedGeneralFiles.forEach(file => {
      state.files.push({
        id: Date.now() + Math.floor(Math.random() * 100),
        name: file.name,
        target,
        category: 'Document Upload',
        size: file.size,
        date: 'Oct 16, 2026'
      });
    });
    addActivity(`Uploaded ${stagedGeneralFiles.length} file(s) to ${target}`, 'Just now');
    directUploadForm.reset();
    stagedGeneralFiles = [];
    if (generalSelectedFilesList) generalSelectedFilesList.innerHTML = '';
    directUploadModal.classList.remove('active');
    updateAll();
  });

  function renderFilesTable() {
    if (!dashboardFilesTableBody) return;
    dashboardFilesTableBody.innerHTML = '';

    if (state.files.length === 0) {
      if (dashboardFilesTable) dashboardFilesTable.style.display = 'none';
      if (emptyFilesState) emptyFilesState.style.display = 'block';
    } else {
      if (dashboardFilesTable) dashboardFilesTable.style.display = 'table';
      if (emptyFilesState) emptyFilesState.style.display = 'none';

      state.files.forEach(file => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td><strong style="color: #0f172a;"><i class="fa-regular fa-file-lines cyan-accent"></i> ${file.name}</strong></td>
          <td style="color: var(--text-dark-muted);">${file.target}</td>
          <td><span class="file-pill">${file.category}</span></td>
          <td style="font-family: var(--font-mono); font-size: 11px;">${file.size}</td>
          <td style="font-size: 11px; color: var(--text-dark-muted);">${file.date}</td>
          <td style="text-align: right;">
            <button type="button" class="btn-download-file" onclick="downloadSimulation('${file.name}')">
              <i class="fa-solid fa-download"></i> Get
            </button>
            <button type="button" class="btn-delete-employee" onclick="requestDeleteFile(${file.id})">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </td>
        `;
        dashboardFilesTableBody.appendChild(row);
      });
    }

    const totalF = state.files.length;
    if (metricTotalFiles) metricTotalFiles.textContent = totalF;
    if (sidebarFilesBadge) sidebarFilesBadge.textContent = totalF;
    if (fileCountPill) fileCountPill.textContent = `${totalF} Files Stored`;
  }

  window.downloadSimulation = (fileName) => alert(`Downloading encrypted file "${fileName}" from dedicated tenant bucket...`);
  window.requestDeleteFile = (id) => { const f = state.files.find(x => x.id === id); if (f) openDeleteModal('file', id, f.name); };

  // Deletion Modal
  function openDeleteModal(type, id, itemName) {
    pendingDeletion.type = type;
    pendingDeletion.id = id;
    if (type === 'project') {
      deleteConfirmTitle.textContent = 'Confirm Project Deletion';
      deleteConfirmMessage.innerHTML = `Are you sure you want to delete project <strong>"${itemName}"</strong>?`;
    } else if (type === 'task') {
      deleteConfirmTitle.textContent = 'Confirm Task Deletion';
      deleteConfirmMessage.innerHTML = `Are you sure you want to delete task <strong>"${itemName}"</strong>?`;
    } else if (type === 'employee') {
      deleteConfirmTitle.textContent = 'Confirm Employee Deletion';
      deleteConfirmMessage.innerHTML = `Are you sure you want to revoke tenant access for <strong>"${itemName}"</strong>?`;
    } else if (type === 'file') {
      deleteConfirmTitle.textContent = 'Confirm Document Deletion';
      deleteConfirmMessage.innerHTML = `Are you sure you want to delete file <strong>"${itemName}"</strong>?`;
    }
    deleteConfirmModal.classList.add('active');
  }

  btnCancelDelete?.addEventListener('click', () => {
    pendingDeletion.type = null;
    pendingDeletion.id = null;
    deleteConfirmModal.classList.remove('active');
  });

  btnExecuteDelete?.addEventListener('click', () => {
    const { type, id } = pendingDeletion;
    if (type === 'project') {
      const idx = state.projects.findIndex(p => p.id === id);
      if (idx !== -1) { const name = state.projects[idx].name; state.projects.splice(idx, 1); addActivity(`Project "${name}" was deleted`, 'Just now'); }
    } else if (type === 'task') {
      const idx = state.tasks.findIndex(t => t.id === id);
      if (idx !== -1) { const name = state.tasks[idx].name; state.tasks.splice(idx, 1); addActivity(`Task "${name}" was deleted`, 'Just now'); }
    } else if (type === 'employee') {
      const idx = state.employees.findIndex(e => e.id === id);
      if (idx !== -1) { const name = state.employees[idx].name; state.employees.splice(idx, 1); addActivity(`Employee "${name}" access revoked`, 'Just now'); }
    } else if (type === 'file') {
      const idx = state.files.findIndex(f => f.id === id);
      if (idx !== -1) {
        const deletedFile = state.files[idx];
        state.files.splice(idx, 1);
        state.projects.forEach(p => { if (p.files) p.files = p.files.filter(fn => fn !== deletedFile.name); });
        state.tasks.forEach(t => { if (t.files) t.files = t.files.filter(fn => fn !== deletedFile.name); });
        addActivity(`File "${deletedFile.name}" deleted from repository`, 'Just now');
        if (itemFilesModal.classList.contains('active')) renderItemFilesList();
      }
    }
    pendingDeletion.type = null;
    pendingDeletion.id = null;
    deleteConfirmModal.classList.remove('active');
    updateAll();
  });

  window.requestDeleteProject = (id) => { const p = state.projects.find(x => x.id === id); if (p) openDeleteModal('project', id, p.name); };
  window.requestDeleteTask = (id) => { const t = state.tasks.find(x => x.id === id); if (t) openDeleteModal('task', id, t.name); };

  // Form Submissions
  newTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('taskName').value.trim();
    const status = document.getElementById('taskStatus').value;
    const priority = document.getElementById('taskPriority').value;
    const key = document.getElementById('taskKey').value.trim() || 'SPR-01';
    const deadline = document.getElementById('taskDeadline').value;
    const assignee = document.getElementById('taskAssignee').value.trim() || 'Alex Vance';
    const project = document.getElementById('taskProject')?.value || 'Core Architecture HSM';
    const attachedFileNames = stagedTaskFiles.map(f => f.name);

    state.tasks.push({ id: Date.now(), name: `${key}: ${title}`, project, assignee, status, priority, deadline, files: attachedFileNames });
    stagedTaskFiles.forEach(file => {
      state.files.push({ id: Date.now() + Math.floor(Math.random()*100), name: file.name, target: `Task: ${key}`, category: 'Task Attachment', size: file.size, date: 'Oct 16, 2026' });
    });
    addActivity(`Dispatched task [${key}] with ${attachedFileNames.length} file(s)`, 'Just now');
    newTaskForm.reset();
    stagedTaskFiles = [];
    if (taskSelectedFilesList) taskSelectedFilesList.innerHTML = '';
    taskModal.classList.remove('active');
    updateAll();
  });

  newProjectForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('projName').value.trim();
    const desc = document.getElementById('projDesc').value.trim() || 'No description';
    const priority = document.getElementById('projPriority').value;
    const deadline = document.getElementById('projDeadline').value;
    const attachedFileNames = stagedProjectFiles.map(f => f.name);

    state.projects.push({ id: Date.now(), name, desc, priority, deadline, files: attachedFileNames });
    stagedProjectFiles.forEach(file => {
      state.files.push({ id: Date.now() + Math.floor(Math.random()*100), name: file.name, target: `Project: ${name}`, category: 'Project Spec', size: file.size, date: 'Oct 16, 2026' });
    });
    addActivity(`Project "${name}" created with ${attachedFileNames.length} file(s)`, 'Just now');
    newProjectForm.reset();
    stagedProjectFiles = [];
    if (projSelectedFilesList) projSelectedFilesList.innerHTML = '';
    projectModal.classList.remove('active');
    updateAll();
  });

  newEmployeeForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('empNameInput').value.trim();
    const email = document.getElementById('empEmailInput').value.trim();
    const role = document.getElementById('empRoleInput').value;
    const tenantId = document.getElementById('empTenantIdInput').value;
    state.employees.push({ id: Date.now(), name, email, role, tenantId, status: 'Active' });
    addActivity(`Employee "${name}" provisioned to workspace`, 'Just now');
    newEmployeeForm.reset();
    employeeModal.classList.remove('active');
    updateAll();
  });

  dashboardEmployeeTableBody?.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('[data-action="delete-employee"]');
    if (!deleteBtn) return;
    const empId = parseInt(deleteBtn.getAttribute('data-id'), 10);
    const targetEmp = state.employees.find(emp => emp.id === empId);
    if (targetEmp) openDeleteModal('employee', empId, targetEmp.name);
  });

  function renderEmployees() {
    if (!dashboardEmployeeTableBody) return;
    dashboardEmployeeTableBody.innerHTML = '';
    if (state.employees.length === 0) {
      if (dashboardEmployeeTable) dashboardEmployeeTable.style.display = 'none';
      if (emptyEmployeeState) emptyEmployeeState.style.display = 'block';
    } else {
      if (dashboardEmployeeTable) dashboardEmployeeTable.style.display = 'table';
      if (emptyEmployeeState) emptyEmployeeState.style.display = 'none';
      state.employees.forEach(emp => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td><strong>👤 ${emp.name}</strong></td>
          <td style="color: var(--text-dark-muted); font-family: var(--font-mono); font-size: 12px;">${emp.email}</td>
          <td>${emp.role}</td>
          <td><code style="font-family: var(--font-mono); color: var(--primary-blue);">${emp.tenantId}</code></td>
          <td><span class="status-badge-active">${emp.status}</span></td>
          <td style="text-align: right;">
            <button type="button" class="btn-delete-employee" data-action="delete-employee" data-id="${emp.id}" title="Delete Employee">
              <i class="fa-regular fa-trash-can"></i> Delete
            </button>
          </td>
        `;
        dashboardEmployeeTableBody.appendChild(row);
      });
    }
    const empCount = state.employees.length;
    if (metricTotalEmployees) metricTotalEmployees.textContent = empCount;
    if (sidebarEmployeeBadge) sidebarEmployeeBadge.textContent = empCount;
    if (employeeCountPill) employeeCountPill.textContent = `${empCount} Members`;
    if (settingQuotaSeats) settingQuotaSeats.textContent = `${empCount} / 50 Allocated`;
  }

  function renderProjects() {
    if (state.projects.length === 0) {
      emptyProjectState.style.display = 'block';
      projectListContainer.style.display = 'none';
      if (fullProjectsViewContainer) fullProjectsViewContainer.innerHTML = '<p class="panel-description">No projects created yet.</p>';
      return;
    }
    emptyProjectState.style.display = 'none';
    projectListContainer.style.display = 'flex';

    const html = state.projects.map(p => {
      const pClass = p.priority === 'High Priority' ? 'high' : p.priority === 'Medium' ? 'medium' : 'low';
      const fileCount = p.files ? p.files.length : 0;
      return `
        <div class="project-item-card">
          <div class="proj-info-left">
            <h4><i class="fa-regular fa-folder cyan-accent"></i> ${p.name}</h4>
            <p>${p.desc}</p>
          </div>
          <div class="proj-meta-right">
            <button type="button" class="file-attach-chip" onclick="openItemFilesManager('project', ${p.id}, '${p.name}')" title="Click to Add or Delete Files">
              <i class="fa-solid fa-paperclip"></i> ${fileCount} file${fileCount === 1 ? '' : 's'}
            </button>
            <span class="priority-pill ${pClass}">${p.priority}</span>
            <span class="deadline-tag"><i class="fa-regular fa-calendar"></i> ${p.deadline}</span>
            <button class="btn-delete-project" onclick="requestDeleteProject(${p.id})">Delete</button>
          </div>
        </div>
      `;
    }).join('');

    projectListContainer.innerHTML = html;
    if (fullProjectsViewContainer) fullProjectsViewContainer.innerHTML = html;

    if (taskProjectSelect) {
      taskProjectSelect.innerHTML = '<option value="Core Architecture HSM">Core Architecture HSM</option>' +
        state.projects.map(p => `<option value="${p.name}">${p.name}</option>`).join('');
    }
  }

  function renderKanban() {
    const zones = {
      'To Do': document.getElementById('zone-todo'),
      'In Progress': document.getElementById('zone-inprogress'),
      'Under Review': document.getElementById('zone-underreview'),
      'Completed': document.getElementById('zone-completed')
    };
    const counts = {
      'To Do': document.getElementById('count-todo'),
      'In Progress': document.getElementById('count-inprogress'),
      'Under Review': document.getElementById('count-underreview'),
      'Completed': document.getElementById('count-completed')
    };

    Object.values(zones).forEach(z => { if (z) z.innerHTML = ''; });
    const statusCounts = { 'To Do': 0, 'In Progress': 0, 'Under Review': 0, 'Completed': 0 };

    state.tasks.forEach(task => {
      const zone = zones[task.status];
      if (zone) {
        statusCounts[task.status]++;
        const card = document.createElement('div');
        card.className = 'task-card';
        card.setAttribute('draggable', 'true');
        card.setAttribute('data-id', task.id);
        const fileCount = task.files ? task.files.length : 0;

        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span class="task-proj-tag">${task.project}</span>
            <button type="button" class="file-attach-chip" onclick="openItemFilesManager('task', ${task.id}, '${task.name}')" title="Click to Add or Delete Files">
              <i class="fa-solid fa-paperclip"></i> ${fileCount}
            </button>
          </div>
          <h4 class="task-title">${task.name}</h4>
          <div class="task-footer">
            <span class="task-assignee"><i class="fa-regular fa-user"></i> ${task.assignee}</span>
            <button class="btn-delete-task" onclick="requestDeleteTask(${task.id})"><i class="fa-regular fa-trash-can"></i></button>
          </div>
        `;

        card.addEventListener('dragstart', (e) => {
          if (e.target.closest('.btn-delete-task') || e.target.closest('.file-attach-chip')) { e.preventDefault(); return; }
          e.dataTransfer.setData('text/plain', task.id);
          card.classList.add('dragging');
        });
        card.addEventListener('dragend', () => card.classList.remove('dragging'));
        zone.appendChild(card);
      }
    });

    Object.entries(counts).forEach(([status, el]) => { if (el) el.textContent = statusCounts[status] || 0; });

    document.querySelectorAll('.kanban-column').forEach(col => {
      const zone = col.querySelector('.kanban-drop-zone');
      const targetStatus = col.getAttribute('data-status');
      zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
      zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        const taskId = parseInt(e.dataTransfer.getData('text/plain'), 10);
        const task = state.tasks.find(t => t.id === taskId);
        if (task && task.status !== targetStatus) {
          task.status = targetStatus;
          addActivity(`Task "${task.name}" moved to ${targetStatus}`, 'Just now');
          updateAll();
        }
      });
    });
  }

  function addActivity(msg, time) {
    state.activityFeed.unshift({ msg, time });
    if (state.activityFeed.length === 0) {
      feedEmptyState.style.display = 'block';
      feedStreamContainer.style.display = 'none';
      return;
    }
    feedEmptyState.style.display = 'none';
    feedStreamContainer.style.display = 'flex';
    feedStreamContainer.innerHTML = state.activityFeed.map(f => `
      <div class="feed-entry">
        <i class="fa-solid fa-list-check feed-entry-icon"></i>
        <div class="feed-entry-content">
          <div class="feed-entry-msg">${f.msg}</div>
          <div class="feed-entry-time">${f.time}</div>
        </div>
      </div>
    `).join('');
  }

  // Meetings
  const activeMeetingUrl = document.getElementById('activeMeetingUrl');
  const activeMeetingRoomTitle = document.getElementById('activeMeetingRoomTitle');
  const btnCopyMeetingLink = document.getElementById('btnCopyMeetingLink');
  const btnJoinLiveCall = document.getElementById('btnJoinLiveCall');
  const btnQuickMeeting = document.getElementById('btnQuickMeeting');
  const btnGenerateMeeting = document.getElementById('btnGenerateMeeting');

  function generateMeetingToken() {
    const randomHex = Math.random().toString(36).substring(2, 7) + '-' + Math.random().toString(36).substring(2, 7);
    const domain = sessionStorage.getItem('tenantDomain') || 'alpha';
    return `https://meet.yourapp.com/${domain}-room-${randomHex}`;
  }

  function copyTextToClipboard(text, targetButton) {
    navigator.clipboard.writeText(text).then(() => {
      const originalHtml = targetButton.innerHTML;
      targetButton.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
      setTimeout(() => { targetButton.innerHTML = originalHtml; }, 1800);
    }).catch(() => alert(`Meeting Link: ${text}`));
  }

  function generateAndDisplayNewMeeting(title = 'Ad-hoc Sprint Room') {
    const newUrl = generateMeetingToken();
    if (activeMeetingUrl) activeMeetingUrl.textContent = newUrl;
    if (activeMeetingRoomTitle) activeMeetingRoomTitle.textContent = title;
    addActivity(`Generated meeting link for room "${title}"`, 'Just now');
  }

  btnGenerateMeeting?.addEventListener('click', () => generateAndDisplayNewMeeting(`Sprint Room #${Math.floor(100 + Math.random() * 900)}`));
  btnCopyMeetingLink?.addEventListener('click', () => { if (activeMeetingUrl) copyTextToClipboard(activeMeetingUrl.textContent, btnCopyMeetingLink); });
  window.copyPresetLink = (url) => navigator.clipboard.writeText(url).then(() => alert(`Copied meeting link to clipboard: ${url}`));

  window.launchVideoRoom = (roomTitle, url) => {
    if (videoRoomCallTitle) videoRoomCallTitle.textContent = `${roomTitle} (Encrypted)`;
    videoRoomModal.classList.add('active');
    addActivity(`Joined live conference room: "${roomTitle}"`, 'Just now');
  };

  btnJoinLiveCall?.addEventListener('click', () => window.launchVideoRoom(activeMeetingRoomTitle?.textContent || 'Sprint Live Room', activeMeetingUrl?.textContent || generateMeetingToken()));
  btnQuickMeeting?.addEventListener('click', () => { generateAndDisplayNewMeeting('Instant Architecture Sync'); window.launchVideoRoom('Instant Architecture Sync', activeMeetingUrl.textContent); });

  document.getElementById('dockBtnMic')?.addEventListener('click', function() {
    this.classList.toggle('dock-btn-danger');
    const icon = this.querySelector('i');
    if (icon) { icon.classList.toggle('fa-microphone'); icon.classList.toggle('fa-microphone-slash'); }
  });

  document.getElementById('dockBtnCam')?.addEventListener('click', function() {
    this.classList.toggle('dock-btn-danger');
    const icon = this.querySelector('i');
    if (icon) { icon.classList.toggle('fa-video'); icon.classList.toggle('fa-video-slash'); }
  });

  document.getElementById('dockBtnLeave')?.addEventListener('click', () => {
    videoRoomModal.classList.remove('active');
    addActivity('Left video meeting room', 'Just now');
  });

  // Settings
  const settingsChips = document.querySelectorAll('.settings-chip');
  const settingsTabContents = document.querySelectorAll('.settings-tab-content');
  settingsChips.forEach(chip => {
    chip.addEventListener('click', () => {
      settingsChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const targetTab = chip.getAttribute('data-settings-tab');
      settingsTabContents.forEach(content => { content.classList.toggle('active', content.id === `settings-${targetTab}`); });
    });
  });

  document.getElementById('btnSaveAllSettings')?.addEventListener('click', () => {
    const newWorkspaceName = document.getElementById('settingWorkspaceName')?.value.trim();
    const newDomain = document.getElementById('settingTenantDomain')?.value.trim();
    if (newWorkspaceName) {
      const sidebarName = document.querySelector('.workspace-name');
      if (sidebarName) sidebarName.textContent = newWorkspaceName;
    }
    if (newDomain) {
      sessionStorage.setItem('tenantDomain', newDomain);
      if (welcomeTenant) welcomeTenant.textContent = newDomain;
    }
    addActivity('Tenant settings updated', 'Just now');
    alert('Tenant settings, routing configurations, and security policies successfully saved.');
  });

  document.getElementById('btnRotateKey')?.addEventListener('click', () => openDeleteModal('task', -1, 'Encryption Key Rotation (All Active Sessions)'));

  function updateAll() {
    renderProjects();
    renderKanban();
    renderEmployees();
    renderFilesTable();
    const projLen = state.projects.length;
    const taskLen = state.tasks.length;
    const doneLen = state.tasks.filter(t => t.status === 'Completed').length;
    metricTotalProjects.textContent = projLen;
    metricActiveTasks.textContent = taskLen - doneLen;
    metricCompletedTasks.textContent = doneLen;
    sidebarProjectBadge.textContent = projLen;
    sidebarTaskBadge.textContent = taskLen;
    sprintsPill.textContent = `${projLen} Active`;
  }

  // Sidebar Tabs
  const navTabs = document.querySelectorAll('.sidebar-nav .nav-tab[data-view]');
  const viewPanels = document.querySelectorAll('.view-panel');
  const breadcrumb = document.getElementById('currentBreadcrumb');

  navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      navTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.getAttribute('data-view');
      viewPanels.forEach(p => p.classList.remove('active'));
      const active = document.getElementById(target);
      if (active) {
        active.classList.add('active');
        breadcrumb.textContent = tab.querySelector('span').textContent;
      }
    });
  });

  // Mobile Drawer
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const sidebar = document.getElementById('appSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (mobileBtn && sidebar && backdrop) {
    const toggle = () => { sidebar.classList.toggle('open'); backdrop.classList.toggle('active'); };
    mobileBtn.addEventListener('click', toggle);
    backdrop.addEventListener('click', toggle);
  }

  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    sessionStorage.clear();
    window.location.href = 'login.html';
  });

  // Search
  document.getElementById('dashboardSearch')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    document.querySelectorAll('.project-item-card').forEach(card => { card.style.display = card.textContent.toLowerCase().includes(q) ? 'flex' : 'none'; });
    document.querySelectorAll('.task-card').forEach(card => { card.style.display = card.textContent.toLowerCase().includes(q) ? 'block' : 'none'; });
    document.querySelectorAll('#dashboardFilesTableBody tr').forEach(row => { row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none'; });
  });

  updateAll();
});