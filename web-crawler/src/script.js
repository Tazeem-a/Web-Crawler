  // DOM Elements
        const urlInput = document.getElementById('urlInput');
        const depthInput = document.getElementById('depthInput');
        const depthValue = document.getElementById('depthValue');
        const crawlBtn = document.getElementById('crawlBtn');
        const stopBtn = document.getElementById('stopBtn');
        const clearBtn = document.getElementById('clearBtn');
        const statusMessage = document.getElementById('statusMessage');
        const statusText = document.getElementById('statusText');
        const progressBar = document.querySelector('.progress-bar');
        const progressFill = document.getElementById('progressFill');
        const statsPanel = document.getElementById('statsPanel');
        const resultsSection = document.getElementById('resultsSection');
        const resultsGrid = document.getElementById('resultsGrid');
        const loading = document.getElementById('loading');
        const statTotal = document.getElementById('statTotal');
        const statSuccess = document.getElementById('statSuccess');
        const statFailed = document.getElementById('statFailed');
        const statDomains = document.getElementById('statDomains');

        // State
        let isCrawling = false;
        let crawlProcess = null;
        let results = [];
        let domains = new Set();
        let visitedUrls = 0;
        let successfulCrawls = 0;
        let failedCrawls = 0;

        // Initialize
        depthInput.addEventListener('input', updateDepthValue);
        crawlBtn.addEventListener('click', startCrawling);
        stopBtn.addEventListener('click', stopCrawling);
        clearBtn.addEventListener('click', clearResults);
        
        // Example URLs for quick selection
        const exampleUrls = [
            'https://example.com',
            'https://github.com',
            'https://stackoverflow.com',
            'https://developer.mozilla.org',
            'https://news.ycombinator.com'
        ];

        // Update depth display
        function updateDepthValue() {
            depthValue.textContent = depthInput.value;
            depthValue.style.color = getDepthColor(depthInput.value);
        }

        function getDepthColor(depth) {
            const colors = ['#00ff88', '#2ed573', '#ffa502', '#ff7f50', '#ff4757'];
            return colors[depth - 1] || colors[0];
        }

        // URL validation
        function isValidUrl(url) {
            try {
                const urlObj = new URL(url);
                return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
            } catch {
                return false;
            }
        }

        // Start crawling
        async function startCrawling() {
            const url = urlInput.value.trim();
            const depth = parseInt(depthInput.value);
            
            if (!isValidUrl(url)) {
                showStatus('Please enter a valid URL starting with http:// or https://', 'error');
                return;
            }
            
            // Reset state
            results = [];
            domains.clear();
            visitedUrls = 0;
            successfulCrawls = 0;
            failedCrawls = 0;
            isCrawling = true;
            
            // Update UI
            updateUIState(true);
            showStatus('Starting crawl process...', 'info');
            progressFill.style.width = '0%';
            resultsGrid.innerHTML = '';
            
            // Start crawl process
            crawlProcess = simulateCrawling(url, depth);
        }

        // Simulate crawling (with more realistic data)
        async function simulateCrawling(startUrl, maxDepth) {
            const visited = new Set();
            const queue = [{ url: startUrl, depth: 0, parent: null }];
            const totalPages = Math.min(10 + (maxDepth * 5), 30); // Dynamic limit based on depth
            
            while (queue.length > 0 && visited.size < totalPages && isCrawling) {
                const current = queue.shift();
                
                if (visited.has(current.url) || current.depth > maxDepth) {
                    continue;
                }
                
                visited.add(current.url);
                domains.add(new URL(current.url).hostname);
                visitedUrls = visited.size;
                
                // Update progress
                const progress = (visited.size / totalPages) * 100;
                progressFill.style.width = `${progress}%`;
                
                // Update status
                showStatus(`Crawling: ${current.url} (Depth: ${current.depth})`, 'info');
                
                // Simulate network delay with variation
                await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));
                
                // Simulate response with more realistic data
                const isSuccess = Math.random() > 0.15; // 85% success rate
                const result = createCrawlResult(current, isSuccess);
                results.push(result);
                
                if (isSuccess) {
                    successfulCrawls++;
                    
                    // Add simulated links for next depth level
                    if (current.depth < maxDepth) {
                        const linkCount = Math.floor(Math.random() * 4) + 2; // 2-5 links
                        for (let i = 1; i <= linkCount; i++) {
                            const newUrl = generateRandomUrl(current.url, i);
                            if (!visited.has(newUrl)) {
                                queue.push({
                                    url: newUrl,
                                    depth: current.depth + 1,
                                    parent: current.url
                                });
                            }
                        }
                    }
                } else {
                    failedCrawls++;
                }
                
                // Update stats and UI
                updateStats();
                renderResult(result);
                
                // Update queue display
                showStatus(`Queue: ${queue.length} pages remaining`, 'info');
            }
            
            // Crawling completed
            if (isCrawling) {
                showStatus(`Crawl complete! Processed ${visited.size} pages across ${domains.size} domains.`, 'success');
            } else {
                showStatus('Crawl stopped by user.', 'warning');
            }
            
            updateUIState(false);
        }

        // Generate realistic-looking URLs
        function generateRandomUrl(baseUrl, index) {
            const url = new URL(baseUrl);
            const paths = [
                'about', 'contact', 'products', 'services', 'blog', 
                'news', 'docs', 'api', 'pricing', 'features',
                'team', 'careers', 'support', 'help', 'faq'
            ];
            const extensions = ['', '.html', '.php', '.aspx'];
            const randomPath = paths[Math.floor(Math.random() * paths.length)];
            const randomExt = extensions[Math.floor(Math.random() * extensions.length)];
            
            // 30% chance to go to external domain
            if (Math.random() < 0.3) {
                const domains = ['google.com', 'facebook.com', 'twitter.com', 'linkedin.com', 'youtube.com'];
                const randomDomain = domains[Math.floor(Math.random() * domains.length)];
                return `https://${randomDomain}/${randomPath}${randomExt}`;
            }
            
            return `${url.origin}/${randomPath}${index}${randomExt}`;
        }

        // Create crawl result object
        function createCrawlResult(current, isSuccess) {
            const now = new Date();
            const linkCount = isSuccess ? Math.floor(Math.random() * 5) + 1 : 0;
            const links = [];
            
            for (let i = 0; i < linkCount; i++) {
                links.push(generateRandomUrl(current.url, i));
            }
            
            return {
                url: current.url,
                depth: current.depth,
                status: isSuccess ? 'success' : 'error',
                timestamp: now.toISOString(),
                responseTime: Math.floor(Math.random() * 1000) + 100,
                links: links,
                title: isSuccess ? `Page from ${new URL(current.url).hostname}` : 'Failed to load',
                parent: current.parent
            };
        }

        // Render a result card
        function renderResult(result) {
            const card = document.createElement('div');
            card.className = `crawl-card ${result.status}`;
            
            const time = new Date(result.timestamp).toLocaleTimeString();
            const linkCount = result.links.length;
            
            card.innerHTML = `
                <div class="crawl-url">
                    <i class="fas fa-${result.status === 'success' ? 'check' : 'times'}"></i>
                    ${result.url}
                </div>
                <div class="crawl-meta">
                    <span>Depth: ${result.depth}</span>
                    <span>${time}</span>
                </div>
                <div class="crawl-status status-${result.status}">
                    ${result.status.toUpperCase()} • ${result.responseTime}ms
                </div>
                ${result.status === 'success' ? `
                    <div class="crawl-links">
                        <small>Found ${linkCount} link${linkCount !== 1 ? 's' : ''}</small>
                        ${linkCount > 0 ? `
                            <ul class="links-list">
                                ${result.links.slice(0, 3).map(link => `<li>${link}</li>`).join('')}
                                ${linkCount > 3 ? `<li>... and ${linkCount - 3} more</li>` : ''}
                            </ul>
                        ` : ''}
                    </div>
                ` : `
                    <div class="crawl-links">
                        <small><i class="fas fa-exclamation-triangle"></i> Failed to fetch page content</small>
                    </div>
                `}
            `;
            
            resultsGrid.prepend(card); // Add new cards at the top
        }

        // Update statistics
        function updateStats() {
            statTotal.textContent = visitedUrls;
            statSuccess.textContent = successfulCrawls;
            statFailed.textContent = failedCrawls;
            statDomains.textContent = domains.size;
        }

        // Show status message
        function showStatus(message, type = 'info') {
            statusMessage.style.display = 'flex';
            statusText.textContent = message;
            
            const icons = {
                info: 'fa-info-circle',
                success: 'fa-check-circle',
                error: 'fa-exclamation-circle',
                warning: 'fa-exclamation-triangle'
            };
            
            statusMessage.innerHTML = `
                <i class="fas ${icons[type] || 'fa-info-circle'}" 
                   style="color: ${getStatusColor(type)}"></i>
                <span>${message}</span>
            `;
        }

        function getStatusColor(type) {
            const colors = {
                info: '#3498db',
                success: '#2ecc71',
                error: '#e74c3c',
                warning: '#f39c12'
            };
            return colors[type] || colors.info;
        }

        // Update UI state
        function updateUIState(crawling) {
            isCrawling = crawling;
            crawlBtn.disabled = crawling;
            stopBtn.disabled = !crawling;
            urlInput.disabled = crawling;
            depthInput.disabled = crawling;
            progressBar.style.display = crawling ? 'block' : 'none';
            statsPanel.style.display = visitedUrls > 0 ? 'grid' : 'none';
            resultsSection.style.display = results.length > 0 ? 'block' : 'none';
            loading.style.display = crawling ? 'block' : 'none';
            
            if (!crawling) {
                loading.style.display = 'none';
            }
        }

        // Stop crawling
        function stopCrawling() {
            if (isCrawling) {
                isCrawling = false;
                showStatus('Stopping crawl process...', 'warning');
                crawlBtn.disabled = false;
                stopBtn.disabled = true;
            }
        }

        // Clear results
        function clearResults() {
            results = [];
            domains.clear();
            visitedUrls = 0;
            successfulCrawls = 0;
            failedCrawls = 0;
            
            resultsGrid.innerHTML = '';
            resultsSection.style.display = 'none';
            statsPanel.style.display = 'none';
            progressFill.style.width = '0%';
            
            showStatus('Results cleared. Ready to start new crawl.', 'info');
        }

        // Export functions
        function exportJSON() {
            const dataStr = JSON.stringify(results, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
            exportFile(dataUri, 'crawl-results.json');
        }

        function exportCSV() {
            const headers = ['URL', 'Depth', 'Status', 'Response Time', 'Links Count', 'Timestamp'];
            const csvRows = [headers.join(',')];
            
            results.forEach(result => {
                const row = [
                    `"${result.url}"`,
                    result.depth,
                    result.status,
                    result.responseTime,
                    result.links.length,
                    `"${result.timestamp}"`
                ];
                csvRows.push(row.join(','));
            });
            
            const csvString = csvRows.join('\n');
            const dataUri = 'data:text/csv;charset=utf-8,'+ encodeURIComponent(csvString);
            exportFile(dataUri, 'crawl-results.csv');
        }

        function exportFile(dataUri, fileName) {
            const link = document.createElement('a');
            link.setAttribute('href', dataUri);
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showStatus(`Exported ${results.length} results as ${fileName}`, 'success');
        }

        // Initialize
        updateDepthValue();
        showStatus('Ready to start crawling. Enter a URL and click Start Crawling.', 'info');
        
        // Add example URL dropdown functionality
        urlInput.addEventListener('focus', function() {
            if (!this.list) {
                const datalist = document.createElement('datalist');
                datalist.id = 'urlExamples';
                exampleUrls.forEach(url => {
                    const option = document.createElement('option');
                    option.value = url;
                    datalist.appendChild(option);
                });
                document.body.appendChild(datalist);
                this.setAttribute('list', 'urlExamples');
            }
        });