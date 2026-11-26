// Initial sample data for Campus Connect
var defaultPosts = [
    {
        id: 'seed-1',
        title: 'Improve Wi-Fi coverage in academic blocks',
        category: 'Technology',
        description: 'The Wi-Fi signal drops frequently in a few lecture rooms, especially during busy hours. A more stable connection would help with class resources and research.',
        author: 'Anonymous student',
        status: 'Under Review',
        votes: 34,
        timeLabel: '4d ago',
        votedByMe: false
    },
    {
        id: 'seed-2',
        title: 'More affordable and varied canteen options',
        category: 'Food & Dining',
        description: 'It would be great to have a few more affordable meal options and some variety in the daily menu.',
        author: 'Campus student',
        status: 'Open',
        votes: 27,
        timeLabel: '3d ago',
        votedByMe: false
    },
    {
        id: 'seed-3',
        title: 'Extend library hours during exam weeks',
        category: 'Academics',
        description: 'Consider keeping the library open a little later during midterms and end-semester exams so students can study on campus.',
        author: 'Anonymous student',
        status: 'In Progress',
        votes: 21,
        timeLabel: '2d ago',
        votedByMe: false
    },
    {
        id: 'seed-4',
        title: 'Add shaded seating near the central walkway',
        category: 'Facilities',
        description: 'A few shaded benches or seating areas would make the outdoor spaces more comfortable between classes.',
        author: 'Campus student',
        status: 'Open',
        votes: 15,
        timeLabel: '1d ago',
        votedByMe: false
    },
    {
        id: 'seed-5',
        title: 'Improve hostel shuttle timing information',
        category: 'Transport',
        description: 'A central page or display with shuttle timings and delay updates would make planning trips between campus and hostel easier.',
        author: 'Anonymous student',
        status: 'Resolved',
        votes: 12,
        timeLabel: '5d ago',
        votedByMe: false
    },
    {
        id: 'seed-6',
        title: 'Create a clearer process for maintenance requests',
        category: 'Facilities',
        description: 'A simple way to submit and track maintenance requests would help students know when an issue has been reported and addressed.',
        author: 'Campus student',
        status: 'Open',
        votes: 9,
        timeLabel: '6d ago',
        votedByMe: false
    }
];

var posts = [];
var activeStatus = 'all';

// Load saved posts from browser storage or use defaultPosts
function initPosts() {
    var saved = localStorage.getItem('campusConnectPosts');
    if (saved) {
        posts = JSON.parse(saved);
    } else {
        posts = JSON.parse(JSON.stringify(defaultPosts));
    }
}

// Save posts to browser storage
function savePosts() {
    localStorage.setItem('campusConnectPosts', JSON.stringify(posts));
}

// Get CSS badge color class based on status
function getStatusClass(status) {
    if (status === 'Under Review') return 'status-under-review';
    if (status === 'In Progress') return 'status-in-progress';
    if (status === 'Resolved') return 'status-resolved';
    return 'status-open';
}

// Update the 4 summary numbers at the top
function updateStats() {
    var activeCount = 0;
    var resolvedCount = 0;
    var totalVotes = 0;

    for (var i = 0; i < posts.length; i++) {
        totalVotes += posts[i].votes;
        if (posts[i].status === 'Resolved') {
            resolvedCount++;
        } else {
            activeCount++;
        }
    }

    document.getElementById('statTotal').textContent = posts.length;
    document.getElementById('statActive').textContent = activeCount;
    document.getElementById('statResolved').textContent = resolvedCount;
    document.getElementById('statVotes').textContent = totalVotes;
    document.getElementById('filterAllCount').textContent = posts.length;
}

// Display all filtered and sorted feedback cards
function renderBoard() {
    updateStats();

    var searchText = document.getElementById('searchInput').value.toLowerCase();
    var selectedCategory = document.getElementById('categoryFilter').value;
    var sortOrder = document.getElementById('sortSelect').value;

    // Step 1: Filter posts
    var filtered = [];
    for (var i = 0; i < posts.length; i++) {
        var post = posts[i];
        var matchesStatus = (activeStatus === 'all' || post.status === activeStatus);
        var matchesCategory = (selectedCategory === 'all' || post.category === selectedCategory);
        var matchesSearch = (
            post.title.toLowerCase().indexOf(searchText) !== -1 ||
            post.description.toLowerCase().indexOf(searchText) !== -1
        );

        if (matchesStatus && matchesCategory && matchesSearch) {
            filtered.push(post);
        }
    }

    // Step 2: Sort posts
    if (sortOrder === 'popular') {
        filtered.sort(function (a, b) { return b.votes - a.votes; });
    } else if (sortOrder === 'oldest') {
        filtered.reverse();
    }

    // Step 3: Build HTML for cards
    var grid = document.getElementById('issuesGrid');
    var emptyState = document.getElementById('emptyState');
    var html = '';

    for (var j = 0; j < filtered.length; j++) {
        var item = filtered[j];
        var btnClass = item.votedByMe ? 'vote-btn voted' : 'vote-btn';
        var btnText = item.votedByMe ? '✓ Supported · ' + item.votes : '▲ Support · ' + item.votes;
        var disabledAttr = item.votedByMe ? 'disabled' : '';

        html += '<div class="issue-card">';
        html += '  <div class="issue-card-top">';
        html += '    <span class="category-tag">' + item.category + '</span>';
        html += '    <span class="status-tag ' + getStatusClass(item.status) + '">' + item.status + '</span>';
        html += '  </div>';
        html += '  <h3>' + item.title + '</h3>';
        html += '  <p class="issue-description">' + item.description + '</p>';
        html += '  <div class="issue-meta">';
        html += '    <span>' + item.author + '</span>';
        html += '    <span class="dot"></span>';
        html += '    <span>' + item.timeLabel + '</span>';
        html += '  </div>';
        html += '  <div class="issue-card-bottom">';
        html += '    <button class="' + btnClass + '" onclick="upvotePost(\'' + item.id + '\')" ' + disabledAttr + '>' + btnText + '</button>';
        html += '    <button class="admin-open" onclick="openAdminModal()" title="Admin controls">•••</button>';
        html += '  </div>';
        html += '</div>';
    }

    grid.innerHTML = html;
    document.getElementById('resultsText').textContent = 'Showing ' + filtered.length + ' of ' + posts.length + ' suggestions';

    if (filtered.length === 0) {
        grid.classList.add('hidden');
        emptyState.classList.remove('hidden');
    } else {
        grid.classList.remove('hidden');
        emptyState.classList.add('hidden');
    }
}

// Change status pill filter
function setStatusFilter(status, clickedBtn) {
    activeStatus = status;
    var buttons = document.querySelectorAll('.filter-pill');
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove('active');
    }
    clickedBtn.classList.add('active');
    renderBoard();
}

// Upvote a post
function upvotePost(id) {
    for (var i = 0; i < posts.length; i++) {
        if (posts[i].id === id && !posts[i].votedByMe) {
            posts[i].votes++;
            posts[i].votedByMe = true;
            break;
        }
    }
    savePosts();
    renderBoard();
    showToast('Thanks for supporting this idea!');
}

// Show notification message at the bottom
function showToast(msg) {
    var toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () {
        toast.classList.remove('show');
    }, 2500);
}

// Open & close Feedback Modal
function openFeedbackModal() {
    document.getElementById('feedbackModal').classList.remove('hidden');
}

function closeFeedbackModal() {
    document.getElementById('feedbackModal').classList.add('hidden');
    document.getElementById('feedbackForm').reset();
}

// Submit new idea form
document.getElementById('feedbackForm').onsubmit = function (event) {
    event.preventDefault();

    var title = document.getElementById('feedbackTitle').value.trim();
    var category = document.getElementById('feedbackCategory').value;
    var description = document.getElementById('feedbackDescription').value.trim();
    var isAnon = document.getElementById('anonymousCheck').checked;

    var newPost = {
        id: 'post-' + Date.now(),
        title: title,
        category: category,
        description: description,
        author: isAnon ? 'Anonymous student' : 'Campus student',
        status: 'Open',
        votes: 0,
        timeLabel: 'Just now',
        votedByMe: false
    };

    posts.unshift(newPost);
    savePosts();
    closeFeedbackModal();
    renderBoard();
    showToast('Your feedback has been posted!');
};

// Admin Modal controls
function openAdminModal() {
    renderAdminList();
    document.getElementById('adminModal').classList.remove('hidden');
}

function closeAdminModal() {
    document.getElementById('adminModal').classList.add('hidden');
}

function renderAdminList() {
    var list = document.getElementById('adminList');
    var html = '';

    for (var i = 0; i < posts.length; i++) {
        var p = posts[i];
        html += '<div class="admin-item">';
        html += '  <div>';
        html += '    <div class="admin-item-title">' + p.title + '</div>';
        html += '    <div class="admin-item-meta">' + p.category + ' · ' + p.votes + ' votes · ' + p.author + '</div>';
        html += '  </div>';
        html += '  <div class="admin-item-controls">';
        html += '    <select onchange="changePostStatus(\'' + p.id + '\', this.value)">';
        html += '      <option value="Open"' + (p.status === 'Open' ? ' selected' : '') + '>Open</option>';
        html += '      <option value="Under Review"' + (p.status === 'Under Review' ? ' selected' : '') + '>Under Review</option>';
        html += '      <option value="In Progress"' + (p.status === 'In Progress' ? ' selected' : '') + '>In Progress</option>';
        html += '      <option value="Resolved"' + (p.status === 'Resolved' ? ' selected' : '') + '>Resolved</option>';
        html += '    </select>';
        html += '    <button class="delete-post" onclick="deletePost(\'' + p.id + '\')">Delete</button>';
        html += '  </div>';
        html += '</div>';
    }

    list.innerHTML = html;
}

function changePostStatus(id, newStatus) {
    for (var i = 0; i < posts.length; i++) {
        if (posts[i].id === id) {
            posts[i].status = newStatus;
            break;
        }
    }
    savePosts();
    renderBoard();
    showToast('Status updated!');
}

function deletePost(id) {
    var updated = [];
    for (var i = 0; i < posts.length; i++) {
        if (posts[i].id !== id) {
            updated.push(posts[i]);
        }
    }
    posts = updated;
    savePosts();
    renderBoard();
    renderAdminList();
    showToast('Post deleted.');
}

// Connect button click events
document.getElementById('openFeedbackTop').onclick = openFeedbackModal;
document.getElementById('openFeedbackHero').onclick = openFeedbackModal;
document.getElementById('openFeedbackBoard').onclick = openFeedbackModal;
document.getElementById('emptyPostBtn').onclick = openFeedbackModal;
document.getElementById('closeFeedback').onclick = closeFeedbackModal;

document.getElementById('closeAdmin').onclick = closeAdminModal;
document.getElementById('closeAdminDone').onclick = closeAdminModal;
document.getElementById('resetDemo').onclick = function () {
    posts = JSON.parse(JSON.stringify(defaultPosts));
    savePosts();
    renderBoard();
    renderAdminList();
    showToast('Demo data restored.');
};

document.getElementById('searchInput').oninput = renderBoard;
document.getElementById('categoryFilter').onchange = renderBoard;
document.getElementById('sortSelect').onchange = renderBoard;

// Start the page
initPosts();
renderBoard();