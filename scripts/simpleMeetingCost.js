// Simple Meeting Cost Calculator - Standalone Version for Testing
(function() {
    'use strict';

    // Configuration
    const SALARY_PRESETS = {
        '€20K-30K': { min: 20000, max: 30000, avg: 25000 },
        '€30K-50K': { min: 30000, max: 50000, avg: 40000 },
        '€50K-75K': { min: 50000, max: 75000, avg: 62500 },
        '€75K-100K': { min: 75000, max: 100000, avg: 87500 },
        '€100K-150K': { min: 100000, max: 150000, avg: 125000 },
        '€150K+': { min: 150000, max: 200000, avg: 175000 }
    };

    const WORKING_HOURS_PER_YEAR = 2080;

    const EFFICIENCY_TIPS = [
        { title: "Set Clear Objectives", description: "Define specific outcomes and decisions needed before the meeting ends." },
        { title: "Use Time Boxing", description: "Allocate specific time slots for each agenda item and stick to them." },
        { title: "Consider Shorter Meetings", description: "Try reducing 60-minute meetings to 30 minutes or 30-minute meetings to 15 minutes." },
        { title: "Prepare an Agenda", description: "Share a structured agenda 24 hours before the meeting with clear action items." },
        { title: "Invite Only Essential People", description: "Review if all participants need to attend the entire meeting duration." },
        { title: "Start and End on Time", description: "Respect everyone's schedule by maintaining punctuality throughout the meeting." }
    ];

    // Global state
    let salaryConfig = null;
    let meetingStartTime = null;
    let costUpdateTimer = null;

    // Main functions
    function showSalaryConfigurationSidebar() {
        console.log('showSalaryConfigurationSidebar called');
        
        // Remove existing sidebar if present
        const existingSidebar = document.getElementById('salary-config-sidebar');
        if (existingSidebar) {
            existingSidebar.remove();
        }

        const sidebar = document.createElement('div');
        sidebar.id = 'salary-config-sidebar';
        sidebar.className = 'meeting-cost-sidebar';
        
        sidebar.innerHTML = `
            <div class="sidebar-content">
                <h3>Meeting Cost Calculator Setup</h3>
                <p>Configure your salary to calculate meeting costs:</p>
                
                <div class="salary-preset-section">
                    <label for="salary-preset">Select salary range:</label>
                    <select id="salary-preset" class="salary-preset-select">
                        <option value="">Choose a range...</option>
                        ${Object.keys(SALARY_PRESETS).map(range => 
                            `<option value="${range}">${range}</option>`
                        ).join('')}
                    </select>
                </div>
                
                <div class="custom-salary-section">
                    <label for="custom-salary">Or enter custom annual salary (€):</label>
                    <input type="number" id="custom-salary" placeholder="e.g., 65000" min="15000" max="500000" />
                </div>
                
                <div class="hourly-rate-display">
                    <p id="calculated-rate">Hourly rate: €0.00</p>
                </div>
                
                <div class="sidebar-buttons">
                    <button id="save-config" class="save-button" disabled>Save Configuration</button>
                    <button id="close-sidebar" class="close-button">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(sidebar);
        console.log('Sidebar added to DOM');
        
        // Setup event handlers immediately
        setupSalaryConfigurationHandlers();
    }

    function setupSalaryConfigurationHandlers() {
        console.log('Setting up salary configuration handlers');
        
        const presetSelect = document.getElementById('salary-preset');
        const customInput = document.getElementById('custom-salary');
        const rateDisplay = document.getElementById('calculated-rate');
        const saveButton = document.getElementById('save-config');
        const closeButton = document.getElementById('close-sidebar');

        if (!presetSelect || !customInput || !rateDisplay || !saveButton || !closeButton) {
            console.error('Missing DOM elements for salary configuration');
            return;
        }

        console.log('All elements found, setting up handlers');

        function updateHourlyRate() {
            console.log('updateHourlyRate called');
            let annualSalary = 0;
            let configType = 'preset';
            let presetValue = '';

            console.log('Preset value:', presetSelect.value, 'Custom value:', customInput.value);

            if (presetSelect.value && presetSelect.value !== '') {
                configType = 'preset';
                presetValue = presetSelect.value;
                customInput.value = '';
                
                const presetData = SALARY_PRESETS[presetSelect.value];
                if (presetData) {
                    annualSalary = presetData.avg;
                    console.log('Using preset:', presetValue, 'Annual salary:', annualSalary);
                }
            } else if (customInput.value && customInput.value !== '') {
                configType = 'custom';
                annualSalary = parseFloat(customInput.value);
                presetSelect.value = '';
                console.log('Using custom salary:', annualSalary);
            }

            if (annualSalary > 0 && !isNaN(annualSalary)) {
                const hourlyRate = annualSalary / WORKING_HOURS_PER_YEAR;
                rateDisplay.textContent = `Hourly rate: €${hourlyRate.toFixed(2)}`;
                saveButton.disabled = false;
                
                salaryConfig = {
                    type: configType,
                    preset: configType === 'preset' ? presetValue : undefined,
                    customAmount: configType === 'custom' ? annualSalary : undefined,
                    hourlyRate: hourlyRate
                };
                
                console.log('Salary config updated:', salaryConfig);
            } else {
                rateDisplay.textContent = 'Hourly rate: €0.00';
                saveButton.disabled = true;
                salaryConfig = null;
                console.log('Invalid salary, config cleared');
            }
        }

        // Add event listeners
        presetSelect.addEventListener('change', function(event) {
            console.log('Preset changed to:', event.target.value);
            updateHourlyRate();
        });

        customInput.addEventListener('input', function(event) {
            console.log('Custom input changed to:', event.target.value);
            updateHourlyRate();
        });

        saveButton.addEventListener('click', function() {
            console.log('Save button clicked');
            if (salaryConfig) {
                localStorage.setItem('meetingCostCalculator_salaryConfig', JSON.stringify(salaryConfig));
                closeSalaryConfigurationSidebar();
                showCostOverlay(); // Show demo overlay
                console.log('Configuration saved successfully');
            }
        });

        closeButton.addEventListener('click', function() {
            console.log('Close button clicked');
            closeSalaryConfigurationSidebar();
        });

        console.log('Event listeners set up successfully');
    }

    function closeSalaryConfigurationSidebar() {
        const sidebar = document.getElementById('salary-config-sidebar');
        if (sidebar) {
            sidebar.remove();
            console.log('Sidebar closed');
        }
    }

    function showCostOverlay() {
        console.log('Showing cost overlay');
        
        // Remove existing overlay
        const existingOverlay = document.getElementById('meeting-cost-overlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }

        const overlay = document.createElement('div');
        overlay.id = 'meeting-cost-overlay';
        overlay.className = 'meeting-cost-overlay';
        
        overlay.innerHTML = `<span class="cost-counter" id="cost-counter">€0.00</span>`;
        
        document.body.appendChild(overlay);

        // Start demo cost calculation
        meetingStartTime = new Date();
        startCostTimer();

        // Add click handler for tips
        const costCounter = document.getElementById('cost-counter');
        if (costCounter) {
            costCounter.addEventListener('click', showEfficiencyTips);
        }
    }

    function startCostTimer() {
        if (costUpdateTimer) {
            clearInterval(costUpdateTimer);
        }

        costUpdateTimer = setInterval(function() {
            updateCostDisplay();
        }, 1000); // Update every second for demo

        updateCostDisplay();
    }

    function updateCostDisplay() {
        const costCounter = document.getElementById('cost-counter');
        if (costCounter && salaryConfig && meetingStartTime) {
            const elapsedHours = (Date.now() - meetingStartTime.getTime()) / (1000 * 60 * 60);
            const participantCount = 4; // Demo: 4 participants
            const totalHourlyRate = salaryConfig.hourlyRate * participantCount;
            const currentCost = totalHourlyRate * elapsedHours;
            
            costCounter.textContent = `€${currentCost.toFixed(2)}`;
        }
    }

    function showEfficiencyTips() {
        console.log('Showing efficiency tips');
        
        // Remove existing dropdown
        const existingDropdown = document.getElementById('efficiency-tips-dropdown');
        if (existingDropdown) {
            existingDropdown.remove();
        }

        // Select 3 random tips
        const selectedTips = EFFICIENCY_TIPS.sort(() => 0.5 - Math.random()).slice(0, 3);
        
        const dropdown = document.createElement('div');
        dropdown.id = 'efficiency-tips-dropdown';
        dropdown.className = 'efficiency-tips-dropdown';
        
        dropdown.innerHTML = `
            <div class="tips-content">
                <h4>💡 Meeting Efficiency Tips</h4>
                <ul class="tips-list">
                    ${selectedTips.map(tip => 
                        `<li>
                            <strong>${tip.title}</strong><br>
                            <span class="tip-description">${tip.description}</span>
                        </li>`
                    ).join('')}
                </ul>
                <button id="close-tips" class="close-tips-button">Close</button>
            </div>
        `;
        
        document.body.appendChild(dropdown);

        // Position dropdown
        const costOverlay = document.getElementById('meeting-cost-overlay');
        if (costOverlay) {
            const overlayRect = costOverlay.getBoundingClientRect();
            dropdown.style.position = 'fixed';
            dropdown.style.top = `${overlayRect.bottom + 5}px`;
            dropdown.style.left = `${overlayRect.left}px`;
            dropdown.style.zIndex = '10001';
        }

        // Add close handler
        const closeButton = document.getElementById('close-tips');
        if (closeButton) {
            closeButton.addEventListener('click', function() {
                dropdown.remove();
            });
        }

        // Auto-hide after 10 seconds
        setTimeout(function() {
            if (dropdown.parentNode) {
                dropdown.remove();
            }
        }, 10000);
    }

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        console.log('Simple Meeting Cost Calculator loaded');
        
        // Find existing configure button and attach event listener
        const existingConfigButton = document.querySelector('.configure-button');
        if (existingConfigButton) {
            console.log('Found existing configure button, attaching event listener');
            existingConfigButton.addEventListener('click', function(event) {
                event.preventDefault();
                event.stopPropagation();
                console.log('Configure button clicked');
                showSalaryConfigurationSidebar();
            });
            console.log('Event listener attached to existing button');
        } else {
            console.log('No existing configure button found, creating new one');
            // Fallback: create new button if HTML button doesn't exist
            const configButton = document.createElement('button');
            configButton.textContent = 'Configure Meeting Cost Calculator';
            configButton.className = 'configure-button';
            configButton.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 9998;
                padding: 10px 16px;
                background: #6264a7;
                color: white;
                border: none;
                border-radius: 4px;
                font-size: 14px;
                cursor: pointer;
                font-family: "Segoe UI", sans-serif;
            `;
            
            configButton.addEventListener('click', function(event) {
                event.preventDefault();
                event.stopPropagation();
                console.log('Configure button clicked');
                showSalaryConfigurationSidebar();
            });
            
            document.body.appendChild(configButton);
            console.log('New configure button added');
        }
    });

})();