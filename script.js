


const KEY = 'letterlink_v3';

const $ = selector => document.querySelector(selector);

const page = location.pathname.split('/').pop() || 'index.html';



const escapeHTML = value =>
    String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));



const seed = () => ({
    session: null,

    users: [
        {
            id: 3,
            name: 'Prof. Karim Rahman',
            email: 'teacher@uni.edu',
            password: 'teacher123',
            role: 'teacher',
            dept: 'CSE'
        },
        {
            id: 4,
            name: 'Dr. Salma Akter',
            email: 'salma@uni.edu',
            password: 'teacher123',
            role: 'teacher',
            dept: 'EEE'
        },
        {
            id: 5,
            name: 'System Admin',
            email: 'admin@uni.edu',
            password: 'admin123',
            role: 'admin'
        }
    ],

    requests: [],

    log: [
        {
            t: 'Workspace created',
            time: new Date().toLocaleString()
        }
    ]
});

const db = () => {
    let data;

    try {
        data = JSON.parse(localStorage.getItem(KEY));
    } catch (error) {
        data = null;
    }

    if (
        !data ||
        !Array.isArray(data.users) ||
        !Array.isArray(data.requests) ||
        !Array.isArray(data.log)
    ) {
        data = seed();
        save(data);
    }

    return data;
};

const save = data =>
    localStorage.setItem(KEY, JSON.stringify(data));

const me = () => {
    const data = db();
    return data.users.find(user => user.id === data.session);
};

const user = id =>
    db().users.find(user => user.id === Number(id)) || {
        name: 'Unknown',
        email: '',
        sid: '',
        dept: ''
    };

const log = (data, message) => {
    data.log.unshift({
        t: message,
        time: new Date().toLocaleString()
    });

    data.log = data.log.slice(0, 100);
};



const logout = () => {
    const data = db();

    data.session = null;

    save(data);

    location.href = 'login.html';
};

const resetDemo = () => {
    if (confirm('Reset all demo data to its original state?')) {
        localStorage.removeItem(KEY);
        location.href = 'login.html';
    }
};



const menus = {
    student: [
        ['student-dashboard.html', '⌂', 'Dashboard'],
        ['request-letter.html', '＋', 'New request'],
        ['my-requests.html', '▤', 'My requests'],
        ['recommendation-letter.html', '✉', 'My letters']
    ],

    teacher: [
        ['teacher-dashboard.html', '⌂', 'Dashboard'],
        ['manage-requests.html', '▣', 'Manage requests'],
        ['recommendation-letter.html', '✉', 'Letters']
    ],

    admin: [
        ['admin-dashboard.html', '▦', 'Admin overview']
    ]
};



function guard(roles) {
    const currentUser = me();

    const allowedRoles = Array.isArray(roles)
        ? roles
        : [roles];

    if (
        !currentUser ||
        !allowedRoles.includes(currentUser.role)
    ) {
        location.href = 'login.html';
        return null;
    }

    const sidebar = $('#sidebar');

    if (sidebar) {
        sidebar.className = 'sidebar';

        sidebar.innerHTML = `
            <a class="side-brand" href="index.html">
                <img src="logo.svg" alt="LetterLink logo">
                LetterLink
            </a>

            <div class="side-label">WORKSPACE</div>

            <nav class="side-nav">
                ${menus[currentUser.role].map(([href, icon, title]) => `
                    <a
                        class="${href === page ? 'active' : ''}"
                        href="${href}"
                    >
                        <span>${icon}</span>
                        ${title}
                    </a>
                `).join('')}
            </nav>

            <div class="side-bottom">
                <a href="index.html">↗ View public home</a>
                <br><br>
                <a href="#" onclick="logout();return false">
                    ⇥ Sign out
                </a>
            </div>
        `;
    }

    if ($('#who')) {
        $('#who').textContent =
            currentUser.name + ' · ' + currentUser.role;
    }

    return currentUser;
}



const badge = status =>
    `<span class="badge ${escapeHTML(status)}">${escapeHTML(status)}</span>`;



function statCards(list) {
    const stats = [
        ['Total requests', list.length, '▤'],
        ['Pending', list.filter(r => r.status === 'Pending').length, '◷'],
        ['Approved', list.filter(r => r.status === 'Approved').length, '✓'],
        ['Rejected', list.filter(r => r.status === 'Rejected').length, '×']
    ];

    return stats.map(([title, number, icon]) => `
        <div class="stat-card">
            <div class="stat-top">
                <span>${title}</span>
                <span class="stat-icon">${icon}</span>
            </div>
            <strong>${number}</strong>
        </div>
    `).join('');
}



function table(list, role) {
    if (!list.length) {
        return `
            <div class="empty-state">
                No requests to display yet.
            </div>
        `;
    }

    return `
        <div class="table-wrap">
            <table class="data-table">

                <thead>
                    <tr>
                        <th>Request ID</th>
                        <th>${role === 'student' ? 'Teacher' : 'Student'}</th>
                        <th>Purpose</th>
                        <th>Deadline</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    ${list.map(request => `
                        <tr>
                            <td>
                                <strong>${escapeHTML(request.id)}</strong>
                            </td>

                            <td>
                                ${escapeHTML(
                                    user(
                                        role === 'student'
                                            ? request.teacher
                                            : request.sid
                                    ).name
                                )}
                            </td>

                            <td>
                                ${escapeHTML(request.purpose)}
                                <br>
                                <small>${escapeHTML(request.org)}</small>
                            </td>

                            <td>${escapeHTML(request.deadline)}</td>

                            <td>${badge(request.status)}</td>

                            <td>
                                ${role === 'student'
                                    ? `<button class="btn-xs"
                                        onclick="details('${escapeHTML(request.id)}')">
                                        View details
                                       </button>`
                                    : `<a class="btn-xs"
                                        href="manage-requests.html">
                                        Review
                                       </a>`
                                }
                            </td>
                        </tr>
                    `).join('')}
                </tbody>

            </table>
        </div>
    `;
}



function details(id) {
    const request = db().requests.find(r => r.id === id);

    if (!request) return;

    const student = user(request.sid);
    const teacher = user(request.teacher);

    const modal = document.createElement('div');

    modal.className = 'modal';

    modal.innerHTML = `
        <div class="modal-box">

            <h3>
                ${escapeHTML(request.id)}
                ${badge(request.status)}
            </h3>

            <p>
                <b>Student:</b>
                ${escapeHTML(student.name)}
                (${escapeHTML(student.sid)})
            </p>

            <p>
                <b>Teacher:</b>
                ${escapeHTML(teacher.name)}
            </p>

            <p>
                <b>Purpose:</b>
                ${escapeHTML(request.purpose)}
                —
                ${escapeHTML(request.org)}
            </p>

            <p>
                <b>Request date:</b>
                ${escapeHTML(request.date)}
                ·
                <b>Deadline:</b>
                ${escapeHTML(request.deadline)}
            </p>

            <p>
                <b>Message:</b>
                ${escapeHTML(request.msg || '—')}
            </p>

            <p>
                <b>Teacher feedback:</b>
                ${escapeHTML(request.comment || 'Not provided')}
            </p>

            <div class="request-actions">

                ${request.status === 'Approved'
                    ? `<a class="btn btn-primary btn-sm"
                        href="recommendation-letter.html?id=${encodeURIComponent(request.id)}">
                        View letter
                       </a>`
                    : ''
                }

                <button
                    class="btn btn-outline btn-sm"
                    onclick="this.closest('.modal').remove()"
                >
                    Close
                </button>

            </div>

        </div>
    `;

    modal.addEventListener('click', event => {
        if (event.target === modal) {
            modal.remove();
        }
    });

    document.body.append(modal);
}



function decide(id, status) {
    if (!['Approved', 'Rejected'].includes(status)) return;

    const data = db();

    const request = data.requests.find(r => r.id === id);

    const currentUser = me();

    if (
        !request ||
        !currentUser ||
        currentUser.role !== 'teacher' ||
        request.teacher !== currentUser.id ||
        request.status !== 'Pending'
    ) {
        return;
    }

    request.status = status;

    request.comment =
        $('#c-' + CSS.escape(id))?.value.trim() || '';

    log(
        data,
        currentUser.name + ' ' + status.toLowerCase() + ' ' + id
    );

    save(data);

    drawManage();
}



function delUser(id) {
    const currentUser = me();

    if (!currentUser || currentUser.role !== 'admin') return;

    if (!confirm('Remove this user and their requests?')) return;

    const data = db();

    data.users = data.users.filter(
        user => user.id !== Number(id)
    );

    data.requests = data.requests.filter(
        request =>
            request.sid !== Number(id) &&
            request.teacher !== Number(id)
    );

    log(data, 'Admin removed a user');

    save(data);

    location.reload();
}



const filter = list => {
    const query = ($('#q')?.value || '').toLowerCase();

    const status = $('#st')?.value || '';

    return list.filter(request => {
        const matchesStatus =
            !status || request.status === status;

        const searchable = JSON.stringify([
            request.id,
            request.purpose,
            request.org,
            user(request.sid).name,
            user(request.teacher).name
        ]).toLowerCase();

        return matchesStatus && searchable.includes(query);
    });
};

/* ==========================================
   TEACHER REQUEST MANAGEMENT
   ========================================== */

function drawManage() {
    const currentUser = me();

    if (!currentUser || currentUser.role !== 'teacher') return;

    const list = filter(
        db().requests.filter(
            request => request.teacher === currentUser.id
        )
    );

    $('#list').innerHTML = list.map(request => {
        const student = user(request.sid);

        return `
            <article class="request-card">

                <div class="panel-head">
                    <div>
                        <h3>
                            ${escapeHTML(student.name)}
                            <small>· ${escapeHTML(student.sid)}</small>
                        </h3>

                        <p>
                            ${escapeHTML(student.email)}
                            · ${escapeHTML(request.id)}
                        </p>
                    </div>

                    ${badge(request.status)}
                </div>

                <p>
                    <b>${escapeHTML(request.purpose)}</b>
                    —
                    ${escapeHTML(request.org)}
                </p>

                <p>
                    Application deadline:
                    ${escapeHTML(request.deadline)}
                </p>

                <p>
                    ${escapeHTML(request.msg || 'No additional message.')}
                </p>

                ${request.status === 'Pending'
                    ? `
                        <textarea
                            id="c-${escapeHTML(request.id)}"
                            rows="2"
                            placeholder="Optional feedback for the student..."
                        ></textarea>

                        <div class="request-actions">

                            <button
                                class="btn btn-primary btn-sm"
                                onclick="decide('${escapeHTML(request.id)}','Approved')"
                            >
                                Approve request
                            </button>

                            <button
                                class="btn btn-outline btn-sm"
                                onclick="decide('${escapeHTML(request.id)}','Rejected')"
                            >
                                Reject request
                            </button>

                            <button
                                class="btn-xs"
                                onclick="details('${escapeHTML(request.id)}')"
                            >
                                View details
                            </button>

                        </div>
                    `
                    : `
                        <p>
                            <b>Feedback:</b>
                            ${escapeHTML(request.comment || 'No feedback added.')}
                        </p>

                        <div class="request-actions">
                            <button
                                class="btn-xs"
                                onclick="details('${escapeHTML(request.id)}')"
                            >
                                View details
                            </button>
                        </div>
                    `
                }

            </article>
        `;
    }).join('') || `
        <div class="empty-state">
            No matching requests found.
        </div>
    `;
}



const init = {

/* LOGIN */

'login.html'() {
    const form = $('#f');

    form.onsubmit = event => {
        event.preventDefault();

        const data = db();

        const email = $('#email').value.trim().toLowerCase();

        const password = $('#pw').value;

        const account = data.users.find(
            user =>
                user.email.toLowerCase() === email &&
                user.password === password
        );

        if (!account) {
            $('#err').textContent =
                'Email or password is incorrect. Check your details or register a new account.';

            return;
        }

        data.session = account.id;

        log(data, account.name + ' signed in');

        save(data);

        location.href =
            account.role === 'student'
                ? 'student-dashboard.html'
                : account.role === 'teacher'
                    ? 'teacher-dashboard.html'
                    : 'admin-dashboard.html';
    };
},

/* REGISTRATION */

'register.html'() {
    const form = $('#f');

    const role = $('#role');

    const updateRole = () => {
        const teacher = role.value === 'teacher';

        $('#formEyebrow').textContent =
            teacher ? 'TEACHER REGISTRATION' : 'STUDENT REGISTRATION';

        $('#formTitle').textContent =
            teacher ? 'Create your teacher account' : 'Create your student account';

        $('#formDescription').textContent =
            teacher
                ? 'Register with your faculty information to manage student recommendation requests.'
                : 'Register with your student information to request recommendation letters.';

        $('#visualEyebrow').textContent =
            teacher ? 'FACULTY REGISTRATION' : 'STUDENT REGISTRATION';

        $('#visualTitle').textContent =
            teacher
                ? 'Support students on their next chapter.'
                : 'Make your next application a little easier.';

        $('#visualText').textContent =
            teacher
                ? 'Create your faculty account to review requests and provide recommendations.'
                : 'Create your student account and keep every recommendation request in one place.';

        $('#sidLabel').textContent =
            teacher ? 'Teacher / Faculty ID' : 'Student ID';

        $('#sid').placeholder =
            teacher ? 'FAC-CSE-014' : 'CSE-2024-014';
    };

    role.onchange = updateRole;

    updateRole();

    form.onsubmit = event => {
        event.preventDefault();

        const data = db();

        const value = id => $('#' + id).value.trim();

        const errors = [];

        const accountRole = role.value;

        const identityLabel =
            accountRole === 'teacher'
                ? 'teacher / faculty ID'
                : 'student ID';

        if (value('name').length < 3) {
            errors.push('Enter your full name.');
        }

        if (!value('sid')) {
            errors.push('Enter your ' + identityLabel + '.');
        }

        if (!/^\S+@\S+\.\S+$/.test(value('email'))) {
            errors.push('Enter a valid email.');
        }

        if (
            data.users.some(
                user => user.email.toLowerCase() === value('email').toLowerCase()
            )
        ) {
            errors.push('This email is already registered.');
        }

        if (
            data.users.some(
                user =>
                    user.sid &&
                    user.sid.toLowerCase() === value('sid').toLowerCase()
            )
        ) {
            errors.push('This ID is already registered.');
        }

        if (!value('dept')) {
            errors.push('Choose your department.');
        }

        if (value('pw').length < 6) {
            errors.push('Password must be at least 6 characters.');
        }

        if (value('pw') !== value('pw2')) {
            errors.push('Passwords do not match.');
        }

        if (errors.length) {
            $('#err').textContent = errors.join(' ');
            return;
        }

        data.users.push({
            id: Date.now(),
            name: value('name'),
            sid: value('sid'),
            email: value('email'),
            password: value('pw'),
            dept: value('dept'),
            role: accountRole
        });

        log(data, value('name') + ' registered as ' + accountRole);

        save(data);

        alert(
            (accountRole === 'teacher' ? 'Teacher' : 'Student') +
            ' account created successfully. Please sign in.'
        );

        location.href = 'login.html';
    };
},

/* STUDENT DASHBOARD */

'student-dashboard.html'() {
    const currentUser = guard('student');

    if (!currentUser) return;

    const list = db().requests.filter(
        request => request.sid === currentUser.id
    );

    $('#firstName').textContent =
        currentUser.name.split(' ')[0];

    $('#stats').innerHTML = statCards(list);

    $('#recent').innerHTML = table(
        [...list].reverse().slice(0, 5),
        'student'
    );
},

/* NEW REQUEST */

'request-letter.html'() {
    const currentUser = guard('student');

    if (!currentUser) return;

    $('#info').textContent =
        `Requesting as: ${currentUser.name} · ${currentUser.sid} · ${currentUser.dept} · ${currentUser.email}`;

    const teachers = db().users.filter(
        user => user.role === 'teacher'
    );

    $('#teacher').innerHTML = teachers.length
        ? teachers.map(teacher => `
            <option value="${teacher.id}">
                ${escapeHTML(teacher.name)} —
                ${escapeHTML(teacher.dept || 'Faculty')}
            </option>
        `).join('')
        : '<option value="">No teachers registered</option>';

    const fillTeacherEmail = () => {
        const teacherId = $('#teacher').value;

        $('#temail').value =
            teacherId ? user(teacherId).email : '';
    };

    fillTeacherEmail();

    $('#teacher').onchange = fillTeacherEmail;

    const today = new Date().toISOString().slice(0, 10);

    $('#deadline').min = today;

    $('#f').onsubmit = event => {
        event.preventDefault();

        const teacherId = Number($('#teacher').value);

        const organization = $('#org').value.trim();

        const deadline = $('#deadline').value;

        if (!teacherId || !teachers.some(t => t.id === teacherId)) {
            $('#err').textContent =
                'No available teacher found. Please contact your administrator.';
            return;
        }

        if (!organization) {
            $('#err').textContent =
                'Please enter the university or organization.';
            return;
        }

        if (!deadline || deadline < today) {
            $('#err').textContent =
                'Please select a valid future application deadline.';
            return;
        }

        const data = db();

        const id = 'REQ-' + Date.now();

        data.requests.push({
            id,
            sid: currentUser.id,
            teacher: teacherId,
            date: today,
            purpose: $('#purpose').value,
            org: organization,
            deadline,
            msg: $('#msg').value.trim(),
            status: 'Pending',
            comment: ''
        });

        log(data, currentUser.name + ' submitted ' + id);

        save(data);

        alert('Your request was submitted successfully.');

        location.href = 'my-requests.html';
    };
},

/* MY REQUESTS */

'my-requests.html'() {
    const currentUser = guard('student');

    if (!currentUser) return;

    const draw = () => {
        $('#list').innerHTML = table(
            filter(
                db().requests.filter(
                    request => request.sid === currentUser.id
                )
            ),
            'student'
        );
    };

    $('#q').oninput = draw;
    $('#st').onchange = draw;

    draw();
},

/* TEACHER DASHBOARD */

'teacher-dashboard.html'() {
    const currentUser = guard('teacher');

    if (!currentUser) return;

    const list = db().requests.filter(
        request => request.teacher === currentUser.id
    );

    $('#firstName').textContent =
        currentUser.name
            .replace(/^(Prof\.|Dr\.)\s*/, '')
            .split(' ')[0];

    $('#stats').innerHTML = statCards(list);

    $('#recent').innerHTML = table(
        [...list].reverse().slice(0, 5),
        'teacher'
    );
},

/* MANAGE REQUESTS */

'manage-requests.html'() {
    const currentUser = guard('teacher');

    if (!currentUser) return;

    window.drawManage = drawManage;

    $('#q').oninput = drawManage;
    $('#st').onchange = drawManage;

    drawManage();
},

/* RECOMMENDATION LETTERS */

'recommendation-letter.html'() {
    const currentUser = guard(['student', 'teacher']);

    if (!currentUser) return;

    const data = db();

    const requestedId =
        new URLSearchParams(location.search).get('id');

    const mine = data.requests.filter(request =>
        request.status === 'Approved' &&
        (
            currentUser.role === 'student'
                ? request.sid === currentUser.id
                : request.teacher === currentUser.id
        )
    );

    $('#pick').innerHTML = mine.map(request => `
        <option
            value="${escapeHTML(request.id)}"
            ${request.id === requestedId ? 'selected' : ''}
        >
            ${escapeHTML(request.id)}
            —
            ${escapeHTML(user(request.sid).name)}
            /
            ${escapeHTML(request.org)}
        </option>
    `).join('') || '<option value="">No approved letters</option>';

    const draw = () => {
        const request = mine.find(
            item => item.id === $('#pick').value
        ) || mine[0];

        if (!request) {
            $('#letter').innerHTML = `
                <div class="empty-state">
                    No approved recommendation letters are available yet.
                </div>
            `;

            return;
        }

        const student = user(request.sid);

        const teacher = user(request.teacher);

        $('#letter').innerHTML = `
            <h2>LETTER OF RECOMMENDATION</h2>

            <p style="text-align:right">
                ${new Date().toLocaleDateString()}
            </p>

            <p>
                <b>${escapeHTML(teacher.name)}</b><br>
                Department of ${escapeHTML(teacher.dept || 'Academic Affairs')}<br>
                LetterLink University
            </p>

            <p>
                To<br>
                The Selection Committee<br>
                <b>${escapeHTML(request.org)}</b>
            </p>

            <p>
                <b>
                    Subject: Recommendation for ${escapeHTML(student.name)}
                </b>
            </p>

            <p>Dear Committee Members,</p>

            <p>
                It is my pleasure to recommend
                <b>${escapeHTML(student.name)}</b>,
                a student of the Department of
                ${escapeHTML(student.dept || 'the university')},
                for ${escapeHTML(request.purpose.toLowerCase())}
                at ${escapeHTML(request.org)}.
            </p>

            <p>
                During the time I have known this student,
                they have demonstrated commitment to learning,
                responsibility, and a positive attitude toward
                academic and professional growth. I believe
                these qualities will help them contribute
                meaningfully to your programme.
            </p>

            <p>
                I am pleased to support this application.
                Please feel free to contact me if further
                information is required.
            </p>

            <p>
                Sincerely,<br><br>
                <b>${escapeHTML(teacher.name)}</b><br>
                ${escapeHTML(teacher.dept || 'Faculty')} Department<br>
                ${escapeHTML(teacher.email)}
            </p>
        `;
    };

    $('#pick').onchange = draw;

    draw();
},

/* ADMIN DASHBOARD */

'admin-dashboard.html'() {
    const currentUser = guard('admin');

    if (!currentUser) return;

    const data = db();

    const count = role =>
        data.users.filter(user => user.role === role).length;

    $('#stats').innerHTML = `
        <div class="stat-card">
            <div class="stat-top">
                Students
                <span class="stat-icon">♙</span>
            </div>
            <strong>${count('student')}</strong>
        </div>

        <div class="stat-card">
            <div class="stat-top">
                Teachers
                <span class="stat-icon">♧</span>
            </div>
            <strong>${count('teacher')}</strong>
        </div>

        ${statCards(data.requests)}
    `;

    $('#users').innerHTML = `
        <div class="table-wrap">
            <table class="data-table">

                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Department</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    ${data.users
                        .filter(user => user.role !== 'admin')
                        .map(user => `
                            <tr>
                                <td>
                                    <b>${escapeHTML(user.name)}</b>
                                    <br>
                                    <small>${escapeHTML(user.sid || 'Faculty')}</small>
                                </td>

                                <td>${escapeHTML(user.email)}</td>

                                <td>${escapeHTML(user.role)}</td>

                                <td>${escapeHTML(user.dept || '—')}</td>

                                <td>
                                    <button
                                        class="btn-xs"
                                        onclick="delUser(${user.id})"
                                    >
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                </tbody>

            </table>
        </div>
    `;

    $('#log').innerHTML = data.log
        .slice(0, 10)
        .map(item => `
            <li>
                ${escapeHTML(item.t)}
                <small>· ${escapeHTML(item.time)}</small>
            </li>
        `).join('');
}

};



if (init[page]) {
    init[page]();
}
