const ADMIN_PASSWORD = 'lxb666';
const DEFAULT_CONFIG = {
    assignmentName: '第一次作业',
    deadline: '',
    students: [
        '张橼予',
        '欧祖茹',
        '杨慧琪',
        '许鲜丽',
        '毛美娜',
        '卢梓弘',
        '殷航',
        '刘洋岗',
        '刘楚云',
        '陈雨涵',
        '江杨',
        '黎家伟',
        '林新智',
        '李翔瑞',
        '李盛滨',
        '李晓滨',
        '唐宇翔',
        '唐煌',
        '谢沛彦',
        '黄彦智',
        '翟哲帆',
        '刘君昊',
        '刘东荣',
        '辛嘉颐',
        '罗烨',
        '叶东星',
        '尹晨烨',
        '赖程俊',
        '陈余就',
        '林永畅',
        '刘俊',
        '杨茂斌',
        '梁皓南',
        '温木俊',
        '刘诚锴',
        '马煜轩',
        '郭坤淮',
        '郑雯敏'
    ]
};

let config = {
    assignmentName: '第一次作业',
    deadline: '',
    students: []
};

let submissions = {};

function init() {
    optimizeForWeChat();
    loadData();
    renderConfig();
    renderStudentList();
    renderSubmitSelect();
    updateStats();
    renderSummary();
}

function optimizeForWeChat() {
    document.addEventListener('touchstart', function(e) {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });
    
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(e) {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
}

function loadData() {
    const savedConfig = localStorage.getItem('homeworkConfig');
    const savedSubmissions = localStorage.getItem('homeworkSubmissions');
    
    if (savedConfig) {
        config = JSON.parse(savedConfig);
    } else {
        config = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    }
    
    if (savedSubmissions) {
        submissions = JSON.parse(savedSubmissions);
    }
}

function saveData() {
    localStorage.setItem('homeworkConfig', JSON.stringify(config));
    localStorage.setItem('homeworkSubmissions', JSON.stringify(submissions));
}

function renderConfig() {
    document.getElementById('assignmentName').value = config.assignmentName;
    document.getElementById('deadline').value = config.deadline;
    document.getElementById('studentList').value = config.students.join('\n');
    
    document.getElementById('currentAssignmentName').textContent = config.assignmentName;
    if (config.deadline) {
        const deadlineDate = new Date(config.deadline);
        document.getElementById('currentDeadline').textContent = `截止时间：${formatDateTime(deadlineDate)}`;
    }
}

function formatDateTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function saveConfig() {
    config.assignmentName = document.getElementById('assignmentName').value;
    config.deadline = document.getElementById('deadline').value;
    
    const studentText = document.getElementById('studentList').value;
    config.students = studentText.split('\n')
        .map(name => name.trim())
        .filter(name => name.length > 0);
    
    config.students.forEach(name => {
        if (!submissions[name]) {
            submissions[name] = {
                submitted: false,
                isLate: false,
                content: '',
                files: [],
                submitTime: null
            };
        }
    });
    
    Object.keys(submissions).forEach(name => {
        if (!config.students.includes(name)) {
            delete submissions[name];
        }
    });
    
    saveData();
    renderConfig();
    renderStudentList();
    renderSubmitSelect();
    updateStats();
    renderSummary();
    
    alert('😻 配置已保存！');
}

function resetConfig() {
    if (confirm('确定要重置所有配置吗？提交记录也会被清空。')) {
        config = {
            assignmentName: '第一次作业',
            deadline: '',
            students: []
        };
        submissions = {};
        saveData();
        renderConfig();
        renderStudentList();
        renderSubmitSelect();
        updateStats();
        renderSummary();
    }
}

function renderStudentList() {
    const container = document.getElementById('studentListDisplay');
    
    if (config.students.length === 0) {
        container.innerHTML = '<p style="color: #999; text-align: center; grid-column: 1/-1; padding: 2rem;">请先在配置中添加学生名单</p>';
        return;
    }
    
    container.innerHTML = config.students.map(name => {
        const submission = submissions[name];
        const isSubmitted = submission && submission.submitted;
        const isLate = submission && submission.isLate;
        
        let statusIcon, statusClass;
        if (isSubmitted) {
            if (isLate) {
                statusIcon = '⚠️';
                statusClass = 'late';
            } else {
                statusIcon = '✅';
                statusClass = 'submitted';
            }
        } else {
            statusIcon = '⏳';
            statusClass = 'pending';
        }
        
        return `
            <div class="student-item ${statusClass}" onclick="viewSubmission('${name}')">
                <span class="student-name">${name}</span>
                <span class="student-status">${statusIcon}</span>
            </div>
        `;
    }).join('');
}

function renderSubmitSelect() {
    const select = document.getElementById('submitName');
    select.innerHTML = '<option value="">请选择...</option>';
    
    config.students.forEach(name => {
        const submission = submissions[name];
        const isSubmitted = submission && submission.submitted;
        const isLate = submission && submission.isLate;
        
        let label = name;
        if (isSubmitted) {
            label = isLate ? `${name} (已迟交)` : `${name} (已提交)`;
        }
        select.innerHTML += `<option value="${name}">${label}</option>`;
    });
}

function updateStats() {
    const total = config.students.length;
    const submitted = Object.values(submissions).filter(s => s.submitted).length;
    const pending = total - submitted;
    
    document.getElementById('totalCount').textContent = total;
    document.getElementById('submittedCount').textContent = submitted;
    document.getElementById('pendingCount').textContent = pending;
}

function renderSummary() {
    const onTimeList = document.getElementById('onTimeList');
    const lateList = document.getElementById('lateList');
    
    const onTimeStudents = [];
    const lateStudents = [];
    
    config.students.forEach(name => {
        const submission = submissions[name];
        if (submission && submission.submitted) {
            if (submission.isLate) {
                lateStudents.push({ name, submission });
            } else {
                onTimeStudents.push({ name, submission });
            }
        }
    });
    
    document.getElementById('onTimeCount').textContent = onTimeStudents.length;
    document.getElementById('lateCount').textContent = lateStudents.length;
    
    if (onTimeStudents.length === 0) {
        onTimeList.innerHTML = '<p style="color: #999; text-align: center; grid-column: 1/-1; padding: 1rem;">暂无准时提交的作业</p>';
    } else {
        onTimeList.innerHTML = onTimeStudents.map(({ name, submission }) => `
            <div class="summary-card on-time" onclick="viewSubmission('${name}')">
                <div class="summary-card-header">
                    <span class="summary-card-name">${name}</span>
                    <span class="summary-card-time">${formatDateTime(new Date(submission.submitTime))}</span>
                </div>
                <p class="summary-card-preview">${submission.content || '(仅上传文件)'}</p>
            </div>
        `).join('');
    }
    
    if (lateStudents.length === 0) {
        lateList.innerHTML = '<p style="color: #999; text-align: center; grid-column: 1/-1; padding: 1rem;">暂无迟交的作业</p>';
    } else {
        lateList.innerHTML = lateStudents.map(({ name, submission }) => `
            <div class="summary-card late" onclick="viewSubmission('${name}')">
                <div class="summary-card-header">
                    <span class="summary-card-name">${name}</span>
                    <span class="summary-card-time">${formatDateTime(new Date(submission.submitTime))}</span>
                </div>
                <p class="summary-card-preview">${submission.content || '(仅上传文件)'}</p>
            </div>
        `).join('');
    }
}

function displaySelectedFiles() {
    const fileInput = document.getElementById('submitFile');
    const filesList = document.getElementById('selectedFilesList');
    
    if (fileInput.files.length === 0) {
        filesList.innerHTML = '';
        return;
    }
    
    let html = '';
    for (let i = 0; i < fileInput.files.length; i++) {
        html += `<div class="selected-file"><span>📎</span><span>${fileInput.files[i].name}</span></div>`;
    }
    filesList.innerHTML = html;
}

function submitHomework() {
    const name = document.getElementById('submitName').value;
    const content = document.getElementById('submitContent').value;
    const fileInput = document.getElementById('submitFile');
    
    if (!name) {
        alert('请选择姓名！');
        return;
    }
    
    if (!content && fileInput.files.length === 0) {
        alert('请输入作业内容或上传文件！');
        return;
    }
    
    const now = new Date();
    let isLate = false;
    let confirmMessage = '';
    
    if (config.deadline) {
        const deadline = new Date(config.deadline);
        if (now > deadline) {
            isLate = true;
            if (!confirm('当前已超过截止时间，提交将被标记为迟交。确定要提交吗？')) {
                return;
            }
        }
    }
    
    const fileNames = [];
    for (let i = 0; i < fileInput.files.length; i++) {
        fileNames.push(fileInput.files[i].name);
    }
    
    submissions[name] = {
        submitted: true,
        isLate: isLate,
        content: content,
        files: fileNames,
        submitTime: now.toISOString()
    };
    
    saveData();
    renderStudentList();
    renderSubmitSelect();
    updateStats();
    renderSummary();
    
    document.getElementById('submitContent').value = '';
    document.getElementById('submitFile').value = '';
    document.getElementById('submitName').value = '';
    document.getElementById('selectedFilesList').innerHTML = '';
    
    if (isLate) {
        showSadnessEffect();
        alert('😿 作业已提交（迟交）！');
    } else {
        showCelebrationEffect();
        alert('🎉 作业提交成功！太棒了！');
    }
}

function viewSubmission(name) {
    const submission = submissions[name];
    
    if (!submission || !submission.submitted) {
        alert(`${name} 还没有提交作业`);
        return;
    }
    
    let message = `${name} 的作业\n`;
    message += `提交时间：${formatDateTime(new Date(submission.submitTime))}`;
    if (submission.isLate) {
        message += ' ⚠️ 迟交';
    }
    message += '\n\n';
    
    if (submission.content) {
        message += `作业内容：\n${submission.content}\n\n`;
    }
    
    if (submission.files.length > 0) {
        message += `上传文件：\n${submission.files.join('\n')}`;
    }
    
    alert(message);
}

function exportCSV() {
    if (config.students.length === 0) {
        alert('请先添加学生名单！');
        return;
    }
    
    const headers = ['姓名', '提交状态', '是否迟交', '提交时间', '作业内容', '上传文件'];
    const rows = [];
    
    config.students.forEach(name => {
        const submission = submissions[name];
        const status = submission && submission.submitted ? '已提交' : '未提交';
        const isLate = submission && submission.isLate ? '是' : '否';
        const submitTime = submission && submission.submitTime ? formatDateTime(new Date(submission.submitTime)) : '';
        const content = submission && submission.content ? submission.content.replace(/\n/g, ' ') : '';
        const files = submission && submission.files ? submission.files.join('; ') : '';
        
        rows.push([name, status, isLate, submitTime, content, files]);
    });
    
    const csvContent = [headers.join(','), ...rows.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadFile(blob, `${config.assignmentName || '作业收集'}_${new Date().toISOString().slice(0, 10)}.csv`);
}

function exportJSON() {
    if (config.students.length === 0) {
        alert('请先添加学生名单！');
        return;
    }
    
    const exportData = {
        assignmentName: config.assignmentName,
        deadline: config.deadline,
        exportTime: new Date().toISOString(),
        students: config.students.map(name => {
            const submission = submissions[name];
            return {
                name: name,
                submitted: submission && submission.submitted,
                isLate: submission && submission.isLate,
                submitTime: submission && submission.submitTime,
                content: submission && submission.content,
                files: submission && submission.files
            };
        })
    };
    
    const jsonContent = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    downloadFile(blob, `${config.assignmentName || '作业收集'}_${new Date().toISOString().slice(0, 10)}.json`);
}

function exportDOCX() {
    if (config.students.length === 0) {
        alert('请先添加学生名单！');
        return;
    }
    
    let htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${config.assignmentName || '作业收集'}</title>
    <style>
        body { font-family: 'Microsoft YaHei', Arial, sans-serif; padding: 20px; }
        h1 { color: #2b5797; text-align: center; }
        .info { margin-bottom: 20px; padding: 10px; background: #f5f5f5; border-radius: 5px; }
        .section-title { margin-top: 30px; color: #2b5797; border-bottom: 2px solid #2b5797; padding-bottom: 5px; }
        .student-card { margin: 15px 0; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
        .student-header { font-weight: bold; font-size: 1.1em; margin-bottom: 10px; }
        .student-meta { color: #666; font-size: 0.9em; margin-bottom: 10px; }
        .late { color: #ff9800; font-weight: bold; }
        .on-time { color: #11998e; font-weight: bold; }
        .content { margin-top: 10px; white-space: pre-wrap; }
        .files { margin-top: 10px; color: #666; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background: #2b5797; color: white; }
    </style>
</head>
<body>
    <h1>${config.assignmentName || '作业收集'}</h1>
    <div class="info">
        <p><strong>导出时间：</strong>${formatDateTime(new Date())}</p>
        ${config.deadline ? `<p><strong>截止时间：</strong>${formatDateTime(new Date(config.deadline))}</p>` : ''}
        <p><strong>总人数：</strong>${config.students.length}</p>
    </div>
`;
    
    const onTimeStudents = [];
    const lateStudents = [];
    const pendingStudents = [];
    
    config.students.forEach(name => {
        const submission = submissions[name];
        if (submission && submission.submitted) {
            if (submission.isLate) {
                lateStudents.push({ name, submission });
            } else {
                onTimeStudents.push({ name, submission });
            }
        } else {
            pendingStudents.push(name);
        }
    });
    
    htmlContent += `<h2 class="section-title">📊 统计汇总</h2>`;
    htmlContent += `<table>`;
    htmlContent += `<tr><th>类别</th><th>人数</th></tr>`;
    htmlContent += `<tr><td>准时提交</td><td>${onTimeStudents.length}</td></tr>`;
    htmlContent += `<tr><td>迟交</td><td>${lateStudents.length}</td></tr>`;
    htmlContent += `<tr><td>未提交</td><td>${pendingStudents.length}</td></tr>`;
    htmlContent += `</table>`;
    
    if (onTimeStudents.length > 0) {
        htmlContent += `<h2 class="section-title">✅ 准时提交 (${onTimeStudents.length}人)</h2>`;
        onTimeStudents.forEach(({ name, submission }) => {
            htmlContent += `
<div class="student-card">
    <div class="student-header">${name} <span class="on-time">[准时提交]</span></div>
    <div class="student-meta">提交时间：${formatDateTime(new Date(submission.submitTime))}</div>
    ${submission.content ? `<div class="content">${submission.content}</div>` : ''}
    ${submission.files.length > 0 ? `<div class="files">📎 上传文件：${submission.files.join(', ')}</div>` : ''}
</div>`;
        });
    }
    
    if (lateStudents.length > 0) {
        htmlContent += `<h2 class="section-title">⚠️ 迟交 (${lateStudents.length}人)</h2>`;
        lateStudents.forEach(({ name, submission }) => {
            htmlContent += `
<div class="student-card">
    <div class="student-header">${name} <span class="late">[迟交]</span></div>
    <div class="student-meta">提交时间：${formatDateTime(new Date(submission.submitTime))}</div>
    ${submission.content ? `<div class="content">${submission.content}</div>` : ''}
    ${submission.files.length > 0 ? `<div class="files">📎 上传文件：${submission.files.join(', ')}</div>` : ''}
</div>`;
        });
    }
    
    if (pendingStudents.length > 0) {
        htmlContent += `<h2 class="section-title">⏳ 未提交 (${pendingStudents.length}人)</h2>`;
        htmlContent += `<div class="student-card"><div class="student-header">${pendingStudents.join('、')}</div></div>`;
    }
    
    htmlContent += `
</body>
</html>`;
    
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    downloadFile(blob, `${config.assignmentName || '作业收集'}_${new Date().toISOString().slice(0, 10)}.doc`);
}

function exportFileList() {
    if (config.students.length === 0) {
        alert('请先添加学生名单！');
        return;
    }
    
    let htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${config.assignmentName || '作业收集'}_文件清单</title>
    <style>
        body { font-family: 'Microsoft YaHei', Arial, sans-serif; padding: 20px; }
        h1 { color: #8e44ad; text-align: center; }
        .info { margin-bottom: 20px; padding: 10px; background: #f5f5f5; border-radius: 5px; }
        .section-title { margin-top: 30px; color: #8e44ad; border-bottom: 2px solid #8e44ad; padding-bottom: 5px; }
        .file-item { margin: 10px 0; padding: 12px; border: 1px solid #ddd; border-radius: 5px; background: #fff; }
        .student-name { font-weight: bold; font-size: 1.1em; color: #2c3e50; }
        .file-name { color: #8e44ad; margin-left: 10px; }
        .no-files { color: #999; font-style: italic; }
        .late { color: #ff9800; }
        .on-time { color: #11998e; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background: #8e44ad; color: white; }
    </style>
</head>
<body>
    <h1>📁 ${config.assignmentName || '作业收集'}_文件清单</h1>
    <div class="info">
        <p><strong>导出时间：</strong>${formatDateTime(new Date())}</p>
        ${config.deadline ? `<p><strong>截止时间：</strong>${formatDateTime(new Date(config.deadline))}</p>` : ''}
    </div>
`;
    
    const onTimeStudents = [];
    const lateStudents = [];
    
    config.students.forEach(name => {
        const submission = submissions[name];
        if (submission && submission.submitted && submission.files.length > 0) {
            if (submission.isLate) {
                lateStudents.push({ name, submission });
            } else {
                onTimeStudents.push({ name, submission });
            }
        }
    });
    
    let totalFiles = 0;
    onTimeStudents.forEach(s => totalFiles += s.submission.files.length);
    lateStudents.forEach(s => totalFiles += s.submission.files.length);
    
    htmlContent += `<h2 class="section-title">📊 文件统计</h2>`;
    htmlContent += `<table>`;
    htmlContent += `<tr><th>类别</th><th>学生数</th><th>文件数</th></tr>`;
    htmlContent += `<tr><td>准时提交</td><td>${onTimeStudents.length}</td><td>${onTimeStudents.reduce((sum, s) => sum + s.submission.files.length, 0)}</td></tr>`;
    htmlContent += `<tr><td>迟交</td><td>${lateStudents.length}</td><td>${lateStudents.reduce((sum, s) => sum + s.submission.files.length, 0)}</td></tr>`;
    htmlContent += `<tr><td><strong>总计</strong></td><td><strong>${onTimeStudents.length + lateStudents.length}</strong></td><td><strong>${totalFiles}</strong></td></tr>`;
    htmlContent += `</table>`;
    
    if (onTimeStudents.length > 0) {
        htmlContent += `<h2 class="section-title">✅ 准时提交的文件</h2>`;
        onTimeStudents.forEach(({ name, submission }) => {
            submission.files.forEach(fileName => {
                htmlContent += `
<div class="file-item">
    <span class="student-name">${name}</span>
    <span class="on-time">[准时]</span>
    <span class="file-name">📎 ${fileName}</span>
</div>`;
            });
        });
    }
    
    if (lateStudents.length > 0) {
        htmlContent += `<h2 class="section-title">⚠️ 迟交的文件</h2>`;
        lateStudents.forEach(({ name, submission }) => {
            submission.files.forEach(fileName => {
                htmlContent += `
<div class="file-item">
    <span class="student-name">${name}</span>
    <span class="late">[迟交]</span>
    <span class="file-name">📎 ${fileName}</span>
</div>`;
            });
        });
    }
    
    if (totalFiles === 0) {
        htmlContent += `<p class="no-files" style="text-align: center; padding: 40px; font-size: 1.1em;">暂无上传的文件</p>`;
    }
    
    htmlContent += `
</body>
</html>`;
    
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    downloadFile(blob, `${config.assignmentName || '作业收集'}_文件清单_${new Date().toISOString().slice(0, 10)}.doc`);
}

function downloadFile(blob, filename) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function exportConfig() {
    if (config.students.length === 0) {
        alert('请先添加学生名单！');
        return;
    }
    
    const exportData = {
        version: '1.0',
        config: config,
        exportTime: new Date().toISOString()
    };
    
    const jsonContent = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    downloadFile(blob, `作业配置_${config.assignmentName || '未命名'}_${new Date().toISOString().slice(0, 10)}.json`);
}

function importConfig(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (data.config) {
                if (confirm('确定要导入配置吗？这将覆盖当前配置，但保留已提交的作业记录。')) {
                    config = data.config;
                    
                    config.students.forEach(name => {
                        if (!submissions[name]) {
                            submissions[name] = {
                                submitted: false,
                                isLate: false,
                                content: '',
                                files: [],
                                submitTime: null
                            };
                        }
                    });
                    
                    saveData();
                    renderConfig();
                    renderStudentList();
                    renderSubmitSelect();
                    updateStats();
                    renderSummary();
                    
                    alert('配置导入成功！');
                }
            } else {
                alert('这不是一个有效的配置文件！');
            }
        } catch (error) {
            alert('文件格式错误，请确保是有效的JSON配置文件！');
        }
    };
    
    reader.readAsText(file);
    event.target.value = '';
}

function showInstallPrompt() {
    const promptShown = localStorage.getItem('installPromptShown');
    if (!promptShown) {
        setTimeout(() => {
            const prompt = document.getElementById('installPrompt');
            if (prompt) {
                prompt.style.display = 'block';
            }
        }, 3000);
    }
}

function closeInstallPrompt() {
    const prompt = document.getElementById('installPrompt');
    if (prompt) {
        prompt.style.display = 'none';
        localStorage.setItem('installPromptShown', 'true');
    }
}

function showAdminLogin() {
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
        modal.style.display = 'flex';
        document.getElementById('adminPassword').value = '';
        document.getElementById('adminPassword').focus();
    }
}

function closeAdminLogin() {
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function checkAdminPassword() {
    const passwordInput = document.getElementById('adminPassword');
    const password = passwordInput.value;
    
    if (password === ADMIN_PASSWORD) {
        const configSection = document.getElementById('configSection');
        const adminBtn = document.getElementById('adminLoginBtn');
        
        if (configSection) {
            configSection.style.display = 'block';
        }
        if (adminBtn) {
            adminBtn.textContent = '✅ 已登录';
            adminBtn.onclick = null;
        }
        
        localStorage.setItem('isAdminLoggedIn', 'true');
        closeAdminLogin();
        alert('😸 登录成功！现在可以修改配置了。');
    } else {
        alert('密码错误！');
    }
}

function checkAdminStatus() {
    const isLoggedIn = localStorage.getItem('isAdminLoggedIn');
    if (isLoggedIn === 'true') {
        const configSection = document.getElementById('configSection');
        const adminBtn = document.getElementById('adminLoginBtn');
        
        if (configSection) {
            configSection.style.display = 'block';
        }
        if (adminBtn) {
            adminBtn.textContent = '✅ 已登录';
            adminBtn.onclick = null;
        }
    }
}

function showCelebrationEffect() {
    const container = document.getElementById('celebrationContainer');
    if (!container) return;
    
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff8800', '#8800ff'];
    const confettiCount = 100;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
        container.appendChild(confetti);
    }
    
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

function showSadnessEffect() {
    const container = document.getElementById('sadnessContainer');
    if (!container) return;
    
    const tearCount = 20;
    
    for (let i = 0; i < tearCount; i++) {
        const tear = document.createElement('div');
        tear.className = 'tear';
        tear.textContent = '😢';
        tear.style.left = (20 + Math.random() * 60) + '%';
        tear.style.animationDelay = (Math.random() * 1.5) + 's';
        container.appendChild(tear);
    }
    
    setTimeout(() => {
        container.innerHTML = '';
    }, 3500);
}

function playSelectedVideo() {
    const videoSelect = document.getElementById('videoSelect');
    const video = document.getElementById('catVideo');
    const selectedVideo = videoSelect.value;
    
    if (selectedVideo) {
        video.src = selectedVideo;
        video.style.display = 'block';
        video.load();
        video.play().catch(e => console.log('自动播放被阻止，请手动点击播放'));
    } else {
        video.style.display = 'none';
        video.pause();
    }
}

const videoList = [
    '微信视频2026-03-27_155047_587.mp4',
    '微信视频2026-03-27_155056_399.mp4',
    '微信视频2026-03-27_155105_152.mp4',
    '微信视频2026-03-27_155112_575.mp4',
    '微信视频2026-03-27_155116_924.mp4'
];

let currentVideoIndex = 3;
let autoSwitchEnabled = true;
let switchInterval = 30000;
let switchTimer = null;
let isDarkMode = false;
let currentFilter = 'none';
let currentBrightness = 100;

function toggleControlPanel() {
    const panel = document.getElementById('controlPanel');
    panel.classList.toggle('show');
}

function changeVolume(value) {
    const video = document.getElementById('bgVideo');
    const volumeValue = document.getElementById('volumeValue');
    video.volume = value / 100;
    volumeValue.textContent = value + '%';
    if (value > 0) {
        video.muted = false;
    }
}

function changeBrightness(value) {
    const video = document.getElementById('bgVideo');
    const brightnessValue = document.getElementById('brightnessValue');
    currentBrightness = value;
    brightnessValue.textContent = value + '%';
    updateVideoFilter();
}

function changeFilter(filter) {
    currentFilter = filter;
    updateVideoFilter();
}

function updateVideoFilter() {
    const video = document.getElementById('bgVideo');
    let filterStr = `brightness(${currentBrightness}%)`;
    if (currentFilter !== 'none') {
        filterStr += ' ' + currentFilter;
    }
    video.style.filter = filterStr;
}

function toggleAutoSwitch() {
    const checkbox = document.getElementById('autoSwitch');
    autoSwitchEnabled = checkbox.checked;
    if (autoSwitchEnabled) {
        startAutoSwitch();
    } else {
        stopAutoSwitch();
    }
}

function changeSwitchInterval(value) {
    switchInterval = value * 1000;
    if (autoSwitchEnabled) {
        stopAutoSwitch();
        startAutoSwitch();
    }
}

function startAutoSwitch() {
    stopAutoSwitch();
    switchTimer = setInterval(switchToNextVideo, switchInterval);
}

function stopAutoSwitch() {
    if (switchTimer) {
        clearInterval(switchTimer);
        switchTimer = null;
    }
}

function switchToNextVideo() {
    currentVideoIndex = (currentVideoIndex + 1) % videoList.length;
    const video = document.getElementById('bgVideo');
    video.src = videoList[currentVideoIndex];
    video.load();
    video.play().catch(e => console.log('视频需要用户交互才能播放'));
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);
}

function initVideo() {
    const video = document.getElementById('bgVideo');
    if (video) {
        video.muted = true;
        video.volume = 0;
        
        video.addEventListener('timeupdate', function() {
            if (video.duration && video.currentTime > video.duration - 5) {
                video.currentTime = 0;
                video.play();
            }
        });
        
        video.play().catch(e => console.log('视频需要用户交互才能播放'));
        startAutoSwitch();
    }
}

window.addEventListener('load', () => {
    showInstallPrompt();
    checkAdminStatus();
    initVideo();
});

init();
