function toggleTldr(id) {
    const element = document.getElementById(id);
    if (!element) {
        return;
    }

    if (element.classList.contains('tldr-hidden')) {
        element.classList.remove('tldr-hidden');
        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise([element]);
        }
    } else {
        element.classList.add('tldr-hidden');
    }
}

function initPublicationFilters() {
    const filters = document.getElementById('publication-filters');
    const publications = document.getElementById('selected-publications');
    if (!filters || !publications) {
        return;
    }

    const papers = Array.from(publications.querySelectorAll('.paper-item'));
    const conferenceButtons = Array.from(filters.querySelectorAll('button[data-conference]'));
    const topicButtons = Array.from(filters.querySelectorAll('button[data-topic]'));
    const topicNames = new Map(topicButtons.map(button => [button.dataset.topic, button.textContent.trim()]));

    const paperFilters = papers.map(paper => {
        const topics = (paper.dataset.topics || '').split(/\s+/).filter(topic => topicNames.has(topic));
        if (topics.length) {
            const badges = document.createDocumentFragment();

            for (const topic of topics) {
                const badge = document.createElement('span');
                badge.className = 'publication-label badge rounded-pill fw-normal text-wrap';
                badge.dataset.topic = topic;
                badge.textContent = topicNames.get(topic);
                badges.append(badge);
            }

            paper.querySelector('.paper-actions').prepend(badges);
        }

        return { paper, topics, conference: paper.dataset.conferenceGroup || paper.dataset.venue };
    });

    const venueDetails = document.getElementById('other-cybersecurity-crypto-venues');
    const otherVenues = new Set(paperFilters.filter(({ conference }) => conference === 'other-cybersecurity-crypto')
        .map(({ paper }) => paper.dataset.venue));
    venueDetails.textContent = Array.from(otherVenues).join(', ') || 'No papers in this group';
    const venueGroup = venueDetails.parentElement;
    const resetDismissal = () => venueGroup.removeAttribute('data-venues-dismissed');
    venueGroup.addEventListener('pointerenter', resetDismissal);
    venueGroup.addEventListener('focusin', resetDismissal);
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && venueGroup.matches(':hover, :focus-within')) {
            venueGroup.setAttribute('data-venues-dismissed', '');
        }
    });

    const status = document.getElementById('publication-status');
    function updatePublications() {
        const selectedConferences = new Set(conferenceButtons.filter(button => button.getAttribute('aria-pressed') === 'true')
            .map(button => button.dataset.conference));
        const selectedTopics = new Set(topicButtons.filter(button => button.getAttribute('aria-pressed') === 'true')
            .map(button => button.dataset.topic));
        let visibleCount = 0;

        for (const { paper, topics, conference } of paperFilters) {
            const matchesTopic = selectedTopics.size === 0 || topics.some(topic => selectedTopics.has(topic));
            const matchesConference = selectedConferences.size === 0 || selectedConferences.has(conference);
            paper.hidden = !matchesTopic || !matchesConference;
            visibleCount += Number(!paper.hidden);
        }

        status.textContent = visibleCount
            ? `${visibleCount} ${visibleCount === 1 ? 'publication' : 'publications'} shown.`
            : 'No publications match the selected filters.';
        status.classList.toggle('visually-hidden', visibleCount > 0);
    }

    for (const button of [...topicButtons, ...conferenceButtons]) {
        const { topic, conference } = button.dataset;
        const count = paperFilters.filter(paper => topic ? paper.topics.includes(topic) : paper.conference === conference).length;
        button.textContent = `${button.textContent.trim()} (${count})`;

        button.addEventListener('click', () => {
            const isPressed = button.getAttribute('aria-pressed') === 'true';
            button.setAttribute('aria-pressed', String(!isPressed));
            updatePublications();
        });
    }

    filters.hidden = false;
    updatePublications();
}

initPublicationFilters();
