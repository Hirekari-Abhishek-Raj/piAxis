const API_BASE_URL = 'http://localhost:3000';

// Load all details on page load
document.addEventListener('DOMContentLoaded', () => {
    loadAllDetails();
});

// Load all details
async function loadAllDetails() {
    updateSectionHeading('All Details');
    const detailsList = document.getElementById('detailsList');
    detailsList.innerHTML = '<p class="loading">Loading details...</p>';

    try {
        const response = await fetch(`${API_BASE_URL}/details`);
        if (!response.ok) {
            throw new Error('Failed to fetch details');
        }
        const details = await response.json();
        displayDetails(details, false);
    } catch (error) {
        console.error('Error loading details:', error);
        detailsList.innerHTML =
            '<p class="error">Error loading details. Please make sure the backend server is running.</p>';
    }
}

// Update section heading
function updateSectionHeading(text) {
    const heading = document.querySelector('.details-section h2');
    if (heading) {
        heading.textContent = text;
    }
}

// Display details in the list
function displayDetails(details, isSearch = false) {
    const detailsList = document.getElementById('detailsList');

    if (details.length === 0) {
        detailsList.innerHTML = '<p class="no-results">No details found.</p>';
        if (isSearch) {
            updateSectionHeading('Search Results (0 found)');
        }
        return;
    }

    if (isSearch) {
        updateSectionHeading(`Search Results (${details.length} found)`);
    }

    detailsList.innerHTML = details.map(detail => `
        <div class="detail-card">
            <h3>${escapeHtml(detail.title)}</h3>
            <span class="category">${escapeHtml(detail.category)}</span>
            <p class="tags"><strong>Tags:</strong> ${escapeHtml(detail.tags)}</p>
            <p class="description">${escapeHtml(detail.description)}</p>
        </div>
    `).join('');
}

// Handle search
let searchTimeout;
function handleSearch() {
    clearTimeout(searchTimeout);
    const searchInput = document.getElementById('searchInput').value.trim();
    const detailsList = document.getElementById('detailsList');

    if (searchInput === '') {
        loadAllDetails();
        return;
    }

    // Show loading state
    updateSectionHeading('Searching...');
    detailsList.innerHTML = '<p class="loading">Searching...</p>';

    searchTimeout = setTimeout(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/details/search?q=${encodeURIComponent(searchInput)}`);
            if (!response.ok) {
                throw new Error('Search failed');
            }
            const details = await response.json();
            console.log('Search results:', details); // Debug log
            displayDetails(details, true);
        } catch (error) {
            console.error('Error searching:', error);
            updateSectionHeading('Search Results');
            detailsList.innerHTML =
                '<p class="error">Error performing search. Please try again.</p>';
        }
    }, 300); // Debounce search
}

// Handle suggestion form submission
async function handleSuggestion(event) {
    event.preventDefault();

    const hostElement = document.getElementById('hostElement').value;
    const adjacentElement = document.getElementById('adjacentElement').value;
    const exposure = document.getElementById('exposure').value;

    const suggestionResult = document.getElementById('suggestionResult');
    suggestionResult.classList.remove('show', 'success', 'error');
    suggestionResult.innerHTML = '<p>Loading suggestion...</p>';
    suggestionResult.classList.add('show');

    try {
        const response = await fetch(`${API_BASE_URL}/suggest-detail`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                host_element: hostElement,
                adjacent_element: adjacentElement,
                exposure: exposure
            })
        });

        if (!response.ok) {
            throw new Error('Failed to get suggestion');
        }

        const data = await response.json();
        displaySuggestion(data);
    } catch (error) {
        console.error('Error getting suggestion:', error);
        suggestionResult.innerHTML =
            '<p class="error">Error getting suggestion. Please make sure the backend server is running.</p>';
        suggestionResult.classList.add('error', 'show');
    }
}

// Display suggestion result
function displaySuggestion(data) {
    const suggestionResult = document.getElementById('suggestionResult');
    suggestionResult.classList.remove('error');
    suggestionResult.classList.add('success', 'show');

    if (data.detail) {
        suggestionResult.innerHTML = `
            <h3>Suggested Detail</h3>
            <div class="detail-info">
                <p><strong>Title:</strong> ${escapeHtml(data.detail.title)}</p>
                <p><strong>Category:</strong> ${escapeHtml(data.detail.category)}</p>
                <p><strong>Tags:</strong> ${escapeHtml(data.detail.tags)}</p>
                <p><strong>Description:</strong> ${escapeHtml(data.detail.description)}</p>
            </div>
            <p style="margin-top: 15px;"><strong>Explanation:</strong> ${escapeHtml(data.explanation)}</p>
        `;
    } else {
        suggestionResult.innerHTML = `
            <h3>No Match Found</h3>
            <p>${escapeHtml(data.explanation)}</p>
        `;
        suggestionResult.classList.remove('success');
        suggestionResult.classList.add('error');
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
