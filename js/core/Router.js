/**
 * Router.js - Client-side Router for SPA Navigation
 * Handles view switching without page reloads
 */

const Router = (() => {
    // Route configuration - lazy-loaded for undefined views
    const routes = {
        landing: () => typeof LandingView !== 'undefined' ? LandingView : null,
        home: () => typeof HomeView !== 'undefined' ? HomeView : null,
        learn: () => typeof LearnView !== 'undefined' ? LearnView : null,
        practice: () => typeof PracticeView !== 'undefined' ? PracticeView : null,
        tools: () => typeof ToolsView !== 'undefined' ? ToolsView : null,
        playground: () => typeof PlaygroundView !== 'undefined' ? PlaygroundView : null,
        games: () => typeof GamesView !== 'undefined' ? GamesView : null,
        teacher: () => typeof TeacherView !== 'undefined' ? TeacherView : null,
        analytics: () => typeof AnalyticsView !== 'undefined' ? AnalyticsView : null,
        pastpapers: () => typeof PastPaperView !== 'undefined' ? PastPaperView : null,
        profile: () => typeof ProfileView !== 'undefined' ? ProfileView : null,
        settings: () => typeof SettingsView !== 'undefined' ? SettingsView : null
    };

    let currentView = null;
    let isNavigating = false;
    let navigationTimeoutId = null;
    let isInitialized = false;
    const TRANSITION_DURATION = 300;
    const NAVIGATION_TIMEOUT = 5000; // Safety timeout to reset stuck navigation

    /**
     * The page an address asks for. #learn/data-representation/images is one section of the notes
     */
    const asked = () => {
        const [route, topicPage, sectionPage] = window.location.hash.slice(1).split('/');
        if (!Object.prototype.hasOwnProperty.call(routes, route)) return null;
        const note = route === 'learn' && topicPage && typeof findNote === 'function' ? findNote(topicPage, sectionPage) : null;
        return { route, params: note || {} };
    };

    /**
     * Get view safely
     */
    const getView = (route) => {
        const viewGetter = routes[route];
        if (typeof viewGetter !== 'function') return null;
        
        const view = viewGetter();
        if (!view || typeof view.render !== 'function') return null;
        
        return view;
    };

    /**
     * Escape HTML to prevent XSS
     */
    const escapeHtml = (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };

    /**
     * Show error state in container
     */
    const showError = (container, message = 'Page not found') => {
        const safeMessage = escapeHtml(message);
        container.innerHTML = `
            <div class="error-state" style="text-align: center; padding: 4rem;">
                <span style="font-size: 4rem;">⚠️</span>
                <h2>Something went wrong</h2>
                <p>${safeMessage}</p>
                <button class="btn btn-primary" onclick="Router.navigate('home')">Go Home</button>
            </div>
        `;
    };

    /**
     * The welcome page is in index.html itself (scripts/build-notes.js writes it there), so it can be
     * read before the scripts arrive. If one of them never does, this puts it back instead of an error.
     */
    let welcome = '';
    const keepWelcome = (route) => {
        const container = document.getElementById('main-content');
        if (route !== 'landing' || !welcome || !container) return false;
        container.innerHTML = welcome;
        return true;
    };

    /**
     * Navigate to a route
     * @param {string} route - Route name
     * @param {object} params - Optional parameters
     * @param {boolean} pushState - Whether to push to browser history
     */
    const navigate = (route, params = {}, pushState = true) => {
        // Validate route
        if (!route || typeof route !== 'string') {
            route = 'home';
        }
        
        // Check login status
        const isLoggedIn = typeof Auth !== 'undefined' && Auth.isLoggedIn && Auth.isLoggedIn();
        
        // Redirect logged-in users away from landing page
        if (route === 'landing' && isLoggedIn) {
            route = 'home';
        }
        
        // Check guest access restrictions (before setting isNavigating)
        if (typeof GuestLimiter !== 'undefined') {
            const access = GuestLimiter.canAccessRoute(route);
            if (!access.allowed) {
                GuestLimiter.showSignupPrompt(access.reason, route);
                return;
            }
        }
        
        // Hide/show navigation based on route and login status
        const nav = document.querySelector('.main-nav');
        const footer = document.querySelector('.main-footer');
        
        if (route === 'landing' && !isLoggedIn) {
            // Hide nav and footer for guests on landing page
            if (nav) nav.classList.add('hidden');
            if (footer) footer.classList.add('hidden');
            document.body.classList.add('landing-mode');
        } else {
            // Show nav and footer for all other cases
            if (nav) nav.classList.remove('hidden');
            if (footer) footer.classList.remove('hidden');
            document.body.classList.remove('landing-mode');
        }
        
        // Prevent double navigation
        if (isNavigating) {
            return;
        }
        
        isNavigating = true;
        
        // Safety timeout to reset stuck navigation flag
        if (navigationTimeoutId) {
            clearTimeout(navigationTimeoutId);
        }
        navigationTimeoutId = setTimeout(() => {
            isNavigating = false;
            navigationTimeoutId = null;
        }, NAVIGATION_TIMEOUT);
        
        try {
            // Update state
            if (typeof AppState !== 'undefined' && typeof AppState.setState === 'function') {
                AppState.setState('ui.currentRoute', route);
            }
            
            // Update nav links
            document.querySelectorAll('.nav-link').forEach(link => {
                const isActive = link.dataset && link.dataset.route === route;
                link.classList.toggle('active', isActive);
                if (isActive) link.setAttribute('aria-current', 'page');
                else link.removeAttribute('aria-current');
            });

            // Get the view
            const View = getView(route);
            if (!View) {
                if (keepWelcome(route)) {
                    isNavigating = false;
                    return;
                }
                if (route !== 'home') {
                    isNavigating = false;
                    navigate('home', {}, false);
                    return;
                }
                // If even home fails, show error
                const container = document.getElementById('main-content');
                if (container) {
                    showError(container, 'Unable to load the requested page.');
                }
                isNavigating = false;
                return;
            }

            // Cleanup previous view safely
            if (currentView && typeof currentView.cleanup === 'function') {
                try {
                    currentView.cleanup();
                } catch (e) {
                    console.warn('Router: leaving the last page', e); // non-critical
                }
            }

            // Get container
            const container = document.getElementById('main-content');
            if (!container) {
                isNavigating = false;
                return;
            }
            
            // A visitor's first page came with index.html: there is nothing left to draw
            if (route === 'landing' && !currentView && container.querySelector('.landing-page')) {
                currentView = View;
                isNavigating = false;
                return;
            }
            
            // Show loading state
            container.innerHTML = '<div class="loading-spinner"></div>';
            
            // Update browser history (for back/forward navigation)
            if (pushState) {
                try {
                    history.pushState({ route, params }, '', `#${route}`);
                } catch (e) {
                    // History API failure is non-critical
                }
            }
            
            // Add page exit class for smooth transition
            container.classList.add('page-exit');
            
            // Render after transition
            setTimeout(() => {
                try {
                    container.classList.remove('page-exit');
                    currentView = View;
                    
                    // Render the view
                    const content = View.render(params || {});
                    container.innerHTML = typeof content === 'string' ? content : '';
                    
                    // Initialize view
                    if (typeof View.init === 'function') {
                        try {
                            View.init(params || {});
                        } catch (initError) {
                            console.error(`Router: "${route}" did not start properly`, initError); // the page is still shown
                        }
                    }
                    
                    // Scroll to top
                    window.scrollTo(0, 0);
                    
                } catch (error) {
                    console.error(`Router: could not show "${route}"`, error);
                    if (!keepWelcome(route)) showError(container, 'Failed to load the page. Please try again.');
                } finally {
                    isNavigating = false;
                    if (navigationTimeoutId) {
                        clearTimeout(navigationTimeoutId);
                        navigationTimeoutId = null;
                    }
                    afterShown.splice(0).forEach(fn => { try { fn(); } catch (e) { console.error('Router: after showing the page', e); } });
                }
            }, TRANSITION_DURATION);
            
        } catch (error) {
            isNavigating = false;
            if (navigationTimeoutId) {
                clearTimeout(navigationTimeoutId);
                navigationTimeoutId = null;
            }
            
            const container = document.getElementById('main-content');
            if (container && !keepWelcome(route)) {
                showError(container);
            }
        }
    };

    /**
     * Run fn once the page being opened is on screen (straight away if none is).
     * Drawing sooner doesn't work: the new page is drawn over it.
     */
    const afterShown = [];
    const whenShown = (fn) => { if (isNavigating) afterShown.push(fn); else fn(); };

    /**
     * Initialize router
     */
    const init = () => {
        // Prevent double initialization
        if (isInitialized) {
            return;
        }
        
        try {
            const main = document.getElementById('main-content');
            if (main && main.querySelector('.landing-page')) welcome = main.innerHTML;
            
            // Use event delegation for nav clicks (more performant)
            const navHandler = (e) => {
                const link = e.target.closest('.nav-link');
                if (link) {
                    e.preventDefault();
                    const route = link.dataset && link.dataset.route;
                    if (route) {
                        navigate(route);
                    }
                }
            };
            
            // Attach to document once instead of each link
            document.addEventListener('click', navHandler);

            // Handle browser back/forward
            window.addEventListener('popstate', (e) => {
                const to = asked();
                let route = e.state && e.state.route, params = (e.state && e.state.params) || {};
                if (!route) {
                    // An address typed by hand or a plain #link has no saved page.
                    // One that isn't a page (such as "Skip to main content") stays on
                    // this page, and is saved with it so Back can return here.
                    if (window.location.hash.length > 1 && !to) {
                        try { history.replaceState({ route: getCurrentRoute(), params: {} }, ''); } catch (err) { /* non-critical */ }
                        return;
                    }
                    route = to ? to.route : (Auth.isLoggedIn() ? 'home' : 'landing');
                    params = to ? to.params : {};
                }
                // Pressed while another page is still opening: go there straight after,
                // or the page shown wouldn't match the address
                whenShown(() => navigate(route, params, false));
            });

            // Check for initial hash route
            const first = asked();
            
            // Determine initial route based on login status
            const isLoggedIn = typeof Auth !== 'undefined' && Auth.isLoggedIn && Auth.isLoggedIn();
            let initialRoute = isLoggedIn ? 'home' : 'landing', params = {};
            
            // People who are logged in go to the page they asked for. Everybody else starts on the
            // landing page, except for the notes: those are open to all, and the public pages link here
            if (first && first.route !== 'landing' && (isLoggedIn || first.route === 'learn')) {
                initialRoute = first.route;
                params = first.params;
                if (!isLoggedIn) { try { sessionStorage.setItem('guest_mode', 'true'); } catch (e) { /* storage blocked */ } }
            }
            
            isInitialized = true;
            // Remember which page this is, so Back can return to it
            try { history.replaceState({ route: initialRoute, params }, ''); } catch (e) { /* non-critical */ }
            navigate(initialRoute, params, false);
            
        } catch (error) {
            // Try to navigate to home as fallback
            try {
                navigate('home', {}, false);
            } catch (e) {
                // Critical failure
            }
        }
    };

    /**
     * Get current route
     */
    const getCurrentRoute = () => {
        if (typeof AppState !== 'undefined' && typeof AppState.getState === 'function') {
            return AppState.getState('ui.currentRoute') || 'home';
        }
        const to = asked();
        return to ? to.route : 'home';
    };

    /**
     * Check if a route exists
     */
    const hasRoute = (route) => {
        return route && typeof routes[route] === 'function';
    };

    /**
     * Cleanup router state (called on logout)
     */
    const cleanup = () => {
        try {
            // Clear navigation state
            if (navigationTimeoutId) {
                clearTimeout(navigationTimeoutId);
                navigationTimeoutId = null;
            }
            isNavigating = false;
            currentView = null;
            // Don't reset isInitialized - will be set again on next init
        } catch (error) {
            console.error('Error cleaning up router:', error);
        }
    };

    return { 
        navigate, 
        whenShown,
        init,
        getCurrentRoute,
        hasRoute,
        cleanup
    };
})();
