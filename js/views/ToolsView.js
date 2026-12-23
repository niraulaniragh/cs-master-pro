/**
 * ToolsView.js - Enhanced Interactive Learning Tools
 */

const ToolsView = {
    activeTool: null,

    render: () => {
        try {
            return `
            <div class="tools-view">
                <h2>🔧 Interactive Tools</h2>
                <p>Practice with these interactive tools to reinforce your learning</p>
                
                <div class="tools-grid">
                    <button class="tool-card" onclick="ToolsView.openTool('binary', event)">
                        <span class="tool-icon">🔢</span>
                        <h3>Number Base Converter</h3>
                        <p>Convert between binary, denary, hex with visual breakdowns</p>
                    </button>
                    
                    <button class="tool-card" onclick="ToolsView.openTool('logic', event)">
                        <span class="tool-icon">⚡</span>
                        <h3>Logic Gates</h3>
                        <p>Build and test logic gate circuits</p>
                    </button>
                    
                    <button class="tool-card" onclick="ToolsView.openTool('algorithm', event)">
                        <span class="tool-icon">📊</span>
                        <h3>Algorithm Visualizer</h3>
                        <p>Watch sorting and searching algorithms in action</p>
                    </button>
                    
                    <button class="tool-card" onclick="ToolsView.openTool('ascii', event)">
                        <span class="tool-icon">📝</span>
                        <h3>ASCII Table</h3>
                        <p>Look up ASCII codes and characters</p>
                    </button>
                    
                    <button class="tool-card" onclick="ToolsView.openTool('filesize', event)">
                        <span class="tool-icon">📁</span>
                        <h3>File Size Calculator</h3>
                        <p>Calculate image and sound file sizes</p>
                    </button>
                    
                    <button class="tool-card" onclick="ToolsView.openTool('cipher', event)">
                        <span class="tool-icon">🔐</span>
                        <h3>Cipher Tool</h3>
                        <p>Practice Caesar and Vigenère ciphers</p>
                    </button>
                    
                    <button class="tool-card" onclick="ToolsView.openTool('tracetable', event)">
                        <span class="tool-icon">📋</span>
                        <h3>Trace Table Creator</h3>
                        <p>Create and practice trace tables</p>
                    </button>
                </div>
                
                <div class="tool-workspace" id="tool-workspace">
                    <div class="tool-placeholder">
                        <span>👆</span>
                        <p>Select a tool above to get started</p>
                    </div>
                </div>
            </div>
        `;
        } catch (error) {
            console.error('ToolsView render error:', error);
            return `
                <div class="tools-view">
                    <div class="error-state">
                        <span class="error-icon">⚠️</span>
                        <h2>Unable to load Tools</h2>
                        <p>Please try refreshing the page.</p>
                        <button class="btn btn-primary" onclick="location.reload()">Refresh</button>
                    </div>
                </div>
            `;
        }
    },

    init: (params = {}) => {
        ToolsView.shiftHistory = [];
        ToolsView.vizRunning = false;
        ToolsView.vizArray = [];
        console.log('🔧 Tools view initialized');
        // Links from the notes open a tool straight away: Router.navigate('tools', { tool: 'binary' })
        if (params && params.tool) {
            const card = document.querySelector(`.tool-card[onclick*="'${String(params.tool).replace(/[^a-z]/g, '')}'"]`);
            if (card) {
                ToolsView.openTool(params.tool, { currentTarget: card });
                const workspace = document.getElementById('tool-workspace');
                if (workspace) {
                    setTimeout(() => {
                        try { workspace.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ }
                    }, 60);
                }
            }
        }
    },

    cleanup: () => {
        // Stop any running visualizations
        ToolsView.vizRunning = false;
        ToolsView.activeTool = null;
        // Clear any shift history
        ToolsView.shiftHistory = [];
        console.log('🔧 Tools view cleanup');
    },

    openTool: (toolId, event) => {
        try {
            // Check guest limits for tool access
            if (typeof GuestLimiter !== 'undefined') {
                const canUse = GuestLimiter.canUseTool(toolId);
                if (!canUse.allowed) {
                    GuestLimiter.showSignupPrompt(canUse.reason, 'tools');
                    return;
                }
                // Record this tool for guest tracking
                GuestLimiter.recordTool(toolId);
            }
            
            ToolsView.activeTool = toolId;
            const workspace = document.getElementById('tool-workspace');
            if (!workspace) return;
            
            document.querySelectorAll('.tool-card').forEach(card => {
                card.classList.remove('active');
            });
            if (event && event.currentTarget) {
                event.currentTarget.classList.add('active');
            }

            switch(toolId) {
                case 'binary':
                    workspace.innerHTML = ToolsView.renderBinaryConverter();
                    break;
                case 'logic':
                    workspace.innerHTML = ToolsView.renderLogicGates();
                    ToolsView.renderTruthTable();
                    break;
                case 'algorithm':
                    workspace.innerHTML = ToolsView.renderAlgorithmVisualizer();
                    ToolsView.initAlgorithmVisualizer();
                    break;
                case 'ascii':
                    workspace.innerHTML = ToolsView.renderASCIITable();
                    break;
                case 'filesize':
                    workspace.innerHTML = ToolsView.renderFileSizeCalculator();
                    ToolsView.calcImageSize();
                    break;
                case 'cipher':
                    workspace.innerHTML = ToolsView.renderCipherTool();
                    break;
                case 'tracetable':
                    workspace.innerHTML = ToolsView.renderTraceTable();
                    break;
            }

            // Track tool usage
            const usedTools = (typeof Storage !== 'undefined' && Storage.load) ? Storage.load('usedTools') || [] : [];
            if (!usedTools.includes(toolId)) {
                usedTools.push(toolId);
                if (typeof Storage !== 'undefined' && Storage.save) {
                    Storage.save('usedTools', usedTools);
                }
                if (usedTools.length >= 5 && typeof AppState !== 'undefined') {
                    AppState.unlockAchievement('tool_master');
                }
            }
        } catch (error) {
            console.error('Error opening tool:', error);
            const workspace = document.getElementById('tool-workspace');
            if (workspace) {
                workspace.innerHTML = `
                    <div class="tool-error">
                        <span>⚠️</span>
                        <p>Failed to load tool. Please try again.</p>
                    </div>
                `;
            }
        }
    },

    // ==================== ENHANCED BINARY CONVERTER ====================
    renderBinaryConverter: () => {
        return `
            <div class="tool-panel binary-converter">
                <h3>🔢 Number Base Converter</h3>
                
                <div class="converter-tabs">
                    <button class="conv-tab active" onclick="ToolsView.switchConverterTab('convert', this)">Convert</button>
                    <button class="conv-tab" onclick="ToolsView.switchConverterTab('add', this)">Binary Addition</button>
                    <button class="conv-tab" onclick="ToolsView.switchConverterTab('shift', this)">Bit Shifting</button>
                </div>
                
                <!-- Conversion Tab -->
                <div class="conv-content" id="conv-convert">
                    <div class="converter-inputs">
                        <div class="input-group">
                            <label>Denary (Base 10)</label>
                            <input type="number" id="denary-input" min="0" max="255" placeholder="0-255"
                                   oninput="ToolsView.convertFromDenary(this.value)">
                        </div>
                        <div class="input-group">
                            <label>Binary (Base 2)</label>
                            <input type="text" id="binary-input" placeholder="e.g., 11010110"
                                   oninput="ToolsView.convertFromBinary(this.value)">
                        </div>
                        <div class="input-group">
                            <label>Hexadecimal (Base 16)</label>
                            <input type="text" id="hex-input" placeholder="e.g., D6"
                                   oninput="ToolsView.convertFromHex(this.value)">
                        </div>
                    </div>
                    
                    <div class="binary-visual">
                        <h4>8-bit Binary Breakdown</h4>
                        <div class="bit-display">
                            <div class="bit-row headers">
                                <span>128</span><span>64</span><span>32</span><span>16</span>
                                <span>8</span><span>4</span><span>2</span><span>1</span>
                            </div>
                            <div class="bit-row bits" id="bit-visual">
                                <span class="bit" onclick="ToolsView.toggleBit(0)">0</span>
                                <span class="bit" onclick="ToolsView.toggleBit(1)">0</span>
                                <span class="bit" onclick="ToolsView.toggleBit(2)">0</span>
                                <span class="bit" onclick="ToolsView.toggleBit(3)">0</span>
                                <span class="bit" onclick="ToolsView.toggleBit(4)">0</span>
                                <span class="bit" onclick="ToolsView.toggleBit(5)">0</span>
                                <span class="bit" onclick="ToolsView.toggleBit(6)">0</span>
                                <span class="bit" onclick="ToolsView.toggleBit(7)">0</span>
                            </div>
                        </div>
                        <p class="bit-hint">👆 Click bits to toggle them!</p>
                    </div>
                    
                    <div class="conversion-working" id="conversion-working">
                        <h4>📝 Working (How to convert)</h4>
                        <div class="working-content">Enter a number above to see the conversion working</div>
                    </div>
                    
                    <div class="hex-breakdown" id="hex-breakdown">
                        <h4>🔷 Hex Nibble Breakdown</h4>
                        <div class="nibble-display">
                            <div class="nibble">
                                <div class="nibble-binary" id="nibble-high">0000</div>
                                <div class="nibble-hex" id="nibble-high-hex">0</div>
                            </div>
                            <div class="nibble">
                                <div class="nibble-binary" id="nibble-low">0000</div>
                                <div class="nibble-hex" id="nibble-low-hex">0</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Binary Addition Tab -->
                <div class="conv-content hidden" id="conv-add">
                    <h4>➕ Binary Addition</h4>
                    <p class="tool-desc">Add two 8-bit binary numbers together</p>
                    
                    <div class="addition-inputs">
                        <div class="add-row">
                            <label>Number 1:</label>
                            <input type="text" id="add-num1" placeholder="e.g., 00101101" maxlength="8"
                                   oninput="ToolsView.validateBinaryInput(this)">
                            <span class="denary-preview" id="add-num1-dec">= 0</span>
                        </div>
                        <div class="add-row">
                            <label>Number 2:</label>
                            <input type="text" id="add-num2" placeholder="e.g., 00011010" maxlength="8"
                                   oninput="ToolsView.validateBinaryInput(this)">
                            <span class="denary-preview" id="add-num2-dec">= 0</span>
                        </div>
                    </div>
                    
                    <button class="btn btn-primary" onclick="ToolsView.performBinaryAddition()">Calculate ➕</button>
                    
                    <div class="addition-result hidden" id="addition-result">
                        <div class="add-working">
                            <div class="add-carry" id="add-carry"></div>
                            <div class="add-line" id="add-line1"></div>
                            <div class="add-line" id="add-line2"></div>
                            <div class="add-separator"></div>
                            <div class="add-answer" id="add-answer"></div>
                        </div>
                        <div class="add-summary" id="add-summary"></div>
                    </div>
                </div>
                
                <!-- Bit Shifting Tab -->
                <div class="conv-content hidden" id="conv-shift">
                    <h4>↔️ Bit Shifting</h4>
                    <p class="tool-desc">See how left and right shifts multiply/divide an 8-bit number by 2</p>
                    
                    <div class="shift-input">
                        <label>Enter number (denary):</label>
                        <input type="number" id="shift-num" value="42" min="0" max="255"
                               oninput="ToolsView.updateShiftDisplay()">
                    </div>
                    
                    <div class="shift-display" id="shift-display">
                        <!-- Shift visualization -->
                    </div>
                    
                    <div class="shift-controls">
                        <button class="btn btn-secondary" onclick="ToolsView.performShift('left')">
                            ⬅️ Left Shift (×2)
                        </button>
                        <button class="btn btn-secondary" onclick="ToolsView.performShift('right')">
                            Right Shift (÷2) ➡️
                        </button>
                    </div>
                    
                    <div class="shift-history" id="shift-history">
                        <h4>📋 Shift History</h4>
                        <div class="history-list" id="history-list"></div>
                    </div>
                </div>
            </div>
        `;
    },

    switchConverterTab: (tab, btn) => {
        document.querySelectorAll('.conv-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.conv-content').forEach(c => c.classList.add('hidden'));
        
        btn.classList.add('active');
        document.getElementById(`conv-${tab}`).classList.remove('hidden');
        
        if (tab === 'shift') {
            ToolsView.updateShiftDisplay();
        }
    },

    // The converter works with 8 bits (0 to 255). from: the box being typed in.
    // The other two boxes always show the same number, or are empty.
    showConversion: (from, num, text) => {
        const binary = Helpers.denaryToBinary(num);
        const boxes = { denary: num, binary, hex: Helpers.denaryToHex(num) };
        Object.keys(boxes).forEach(base => {
            if (base !== from) document.getElementById(`${base}-input`).value = boxes[base];
        });
        ToolsView.updateBitVisual(binary);
        ToolsView.updateHexBreakdown(binary);
        ToolsView.updateConversionWorking(from, text);
    },

    clearConversion: (from, message = 'Enter a number above to see the conversion working') => {
        ['denary', 'binary', 'hex'].forEach(base => {
            if (base !== from) document.getElementById(`${base}-input`).value = '';
        });
        ToolsView.updateBitVisual('0');
        ToolsView.updateHexBreakdown('0');
        document.querySelector('.working-content').textContent = message;
    },

    convertFromDenary: (value) => {
        const text = value.trim();
        if (!text) return ToolsView.clearConversion('denary');
        const num = Number(text);
        if (!/^\d+$/.test(text) || num > 255) {
            return ToolsView.clearConversion('denary', 'Type a whole number from 0 to 255, so it fits in 8 bits.');
        }
        ToolsView.showConversion('denary', num, num);
    },

    convertFromBinary: (value) => {
        const text = value.trim();
        if (!text) return ToolsView.clearConversion('binary');
        if (!/^[01]+$/.test(text)) return ToolsView.clearConversion('binary', 'Binary numbers only use 0 and 1.');
        const digits = text.replace(/^0+(?=\d)/, '');
        if (digits.length > 8) return ToolsView.clearConversion('binary', 'Use up to 8 bits (11111111 is 255).');
        ToolsView.showConversion('binary', Helpers.binaryToDenary(digits), digits);
    },

    convertFromHex: (value) => {
        const text = value.trim();
        if (!text) return ToolsView.clearConversion('hex');
        if (!/^[0-9A-Fa-f]+$/.test(text)) return ToolsView.clearConversion('hex', 'Hexadecimal numbers only use 0 to 9 and A to F.');
        const digits = text.replace(/^0+(?=.)/, '');
        if (digits.length > 2) return ToolsView.clearConversion('hex', 'Use up to 2 hex digits (FF is 255), so it fits in 8 bits.');
        ToolsView.showConversion('hex', Helpers.hexToDenary(digits), digits);
    },

    toggleBit: (index) => {
        const bitEls = document.querySelectorAll('#bit-visual .bit');
        const currentBit = bitEls[index].textContent;
        bitEls[index].textContent = currentBit === '0' ? '1' : '0';
        bitEls[index].classList.toggle('active');
        
        // Reconstruct binary and update inputs
        const binary = Array.from(bitEls).map(b => b.textContent).join('');
        document.getElementById('binary-input').value = binary;
        ToolsView.convertFromBinary(binary);
    },

    updateBitVisual: (binary) => {
        const bits = binary.padStart(8, '0').slice(-8).split('');
        const bitEls = document.querySelectorAll('#bit-visual .bit');
        bits.forEach((bit, i) => {
            bitEls[i].textContent = bit;
            bitEls[i].classList.toggle('active', bit === '1');
        });
    },

    updateConversionWorking: (fromBase, value) => {
        const working = document.querySelector('.working-content');
        let html = '';
        
        if (fromBase === 'denary') {
            const num = parseInt(value);
            if (num === 0) {
                html = '<p>0 in denary = 00000000 in binary = 0 in hex</p>';
            } else {
                // Show division method
                let steps = [];
                let n = num;
                while (n > 0) {
                    steps.push({ dividend: n, remainder: n % 2 });
                    n = Math.floor(n / 2);
                }
                html = `
                    <p><strong>Denary to Binary (Division by 2):</strong></p>
                    <div class="working-steps">
                        ${steps.map(s => `${s.dividend} ÷ 2 = ${Math.floor(s.dividend/2)} remainder <strong>${s.remainder}</strong>`).join('<br>')}
                    </div>
                    <p>Read remainders bottom-to-top: <strong>${steps.map(s => s.remainder).reverse().join('')}</strong></p>
                `;
            }
        } else if (fromBase === 'binary') {
            const binary = value.padStart(8, '0');
            const placeValues = [128, 64, 32, 16, 8, 4, 2, 1];
            const activeBits = [];
            let sum = 0;
            
            binary.split('').forEach((bit, i) => {
                if (bit === '1') {
                    activeBits.push(placeValues[i]);
                    sum += placeValues[i];
                }
            });
            
            if (activeBits.length === 0) {
                html = '<p>All bits are 0, so the value is 0</p>';
            } else {
                html = `
                    <p><strong>Binary to Denary (Add place values):</strong></p>
                    <p>${activeBits.join(' + ')} = <strong>${sum}</strong></p>
                `;
            }
        } else if (fromBase === 'hex') {
            const hex = value.toUpperCase().padStart(2, '0');
            const chars = hex.split('');
            const values = chars.map(c => parseInt(c, 16));
            const calc = values.length === 2 ? 
                `${values[0]} × 16 + ${values[1]} = ${values[0] * 16 + values[1]}` :
                `${values[0]}`;
            
            html = `
                <p><strong>Hex to Denary:</strong></p>
                <p>${chars.join('')} → ${calc}</p>
            `;
        }
        
        working.innerHTML = html;
    },

    updateHexBreakdown: (binary) => {
        const padded = binary.padStart(8, '0');
        const high = padded.slice(0, 4);
        const low = padded.slice(4, 8);
        
        document.getElementById('nibble-high').textContent = high;
        document.getElementById('nibble-low').textContent = low;
        document.getElementById('nibble-high-hex').textContent = parseInt(high, 2).toString(16).toUpperCase();
        document.getElementById('nibble-low-hex').textContent = parseInt(low, 2).toString(16).toUpperCase();
    },

    validateBinaryInput: (input) => {
        input.value = input.value.replace(/[^01]/g, '');
        const id = input.id === 'add-num1' ? 'add-num1-dec' : 'add-num2-dec';
        const denary = parseInt(input.value || '0', 2);
        document.getElementById(id).textContent = `= ${denary}`;
    },

    performBinaryAddition: () => {
        const num1 = document.getElementById('add-num1').value.padStart(8, '0');
        const num2 = document.getElementById('add-num2').value.padStart(8, '0');
        
        const dec1 = parseInt(num1, 2);
        const dec2 = parseInt(num2, 2);
        const sum = dec1 + dec2;
        const overflow = sum > 255;
        
        // Add each column from the right. carries[i] is the 1 brought into column i.
        const carries = new Array(8).fill('');
        let result = '';
        let carryBit = 0;
        
        for (let i = 7; i >= 0; i--) {
            if (carryBit) carries[i] = '1';
            const total = parseInt(num1[i]) + parseInt(num2[i]) + carryBit;
            result = (total % 2) + result;
            carryBit = Math.floor(total / 2);
        }
        
        // Same spacing as the numbers below, so each carry sits above its column
        document.getElementById('add-carry').innerHTML = carries.includes('1')
            ? `<span class="num-label">C:</span> ${carries.map(c => c || '&nbsp;').join(' ')}` : '';
        document.getElementById('add-line1').innerHTML = `<span class="num-label">A:</span> ${num1.split('').join(' ')}`;
        document.getElementById('add-line2').innerHTML = `<span class="num-label">B:</span> ${num2.split('').join(' ')} +`;
        document.getElementById('add-answer').innerHTML = `<span class="num-label">=&nbsp;</span> ${result.split('').join(' ')}`;
        
        document.getElementById('add-summary').innerHTML = `
            <p>${dec1} + ${dec2} = ${sum}</p>
            <p>Result in binary: <strong>${result}</strong></p>
            ${overflow ? '<p class="overflow-warning">⚠️ OVERFLOW! Result exceeds 8 bits (255), so the last carry is lost</p>' : ''}
        `;
        
        document.getElementById('addition-result').classList.remove('hidden');
    },

    shiftHistory: [],

    /** The number typed in the shift tool, or null if it doesn't fit in 8 bits */
    shiftNumber: () => {
        const text = document.getElementById('shift-num').value.trim();
        return /^\d+$/.test(text) && Number(text) <= 255 ? Number(text) : null;
    },

    drawShift: (num) => {
        const el = document.getElementById('shift-display');
        if (num === null) {
            el.textContent = 'Type a whole number from 0 to 255, so it fits in 8 bits.';
            return;
        }
        const binary = num.toString(2).padStart(8, '0');
        el.innerHTML = `
            <div class="shift-visual">
                <div class="shift-binary">
                    ${binary.split('').map(b => `<span class="shift-bit ${b === '1' ? 'active' : ''}">${b}</span>`).join('')}
                </div>
                <div class="shift-value">
                    <span>Denary: <strong>${num}</strong></span>
                    <span>Hex: <strong>${num.toString(16).toUpperCase()}</strong></span>
                </div>
            </div>
        `;
    },

    /** A new number was typed: show it and start a new history */
    updateShiftDisplay: () => {
        ToolsView.drawShift(ToolsView.shiftNumber());
        ToolsView.shiftHistory = [];
        document.getElementById('history-list').innerHTML = '<p class="empty-history">Perform shifts to see history</p>';
    },

    performShift: (direction) => {
        const current = ToolsView.shiftNumber();
        if (current === null) {
            Toast.show('Type a whole number from 0 to 255 first', 'warning');
            return;
        }
        const left = direction === 'left';
        // Only 8 bits are kept: a 1 pushed off either end is lost
        const shifted = left ? (current << 1) & 255 : current >> 1;
        const lostBit = left ? current >= 128 : current % 2 === 1;
        
        ToolsView.shiftHistory.push({ from: current, to: shifted, left });
        document.getElementById('history-list').innerHTML = ToolsView.shiftHistory.map(h => `
            <div class="history-item">
                <span>${h.from}</span>
                <span class="history-arrow">${h.left ? '⬅️ ×2' : '➡️ ÷2'}</span>
                <span>${h.to}</span>
            </div>
        `).join('');
        
        document.getElementById('shift-num').value = shifted;
        ToolsView.drawShift(shifted);
        
        if (lostBit && left) {
            Toast.show(`⚠️ Overflow! ${current * 2} needs 9 bits, so the 1 on the left is lost and ${shifted} is left`, 'warning');
        } else if (lostBit) {
            Toast.show('ℹ️ Remainder lost in right shift', 'info');
        }
    },

    // ==================== FILE SIZE CALCULATOR ====================
    renderFileSizeCalculator: () => {
        return `
            <div class="tool-panel filesize-calc">
                <h3>📁 File Size Calculator</h3>
                
                <div class="calc-tabs">
                    <button class="calc-tab active" onclick="ToolsView.switchCalcTab('image', this)">🖼️ Image</button>
                    <button class="calc-tab" onclick="ToolsView.switchCalcTab('sound', this)">🔊 Sound</button>
                </div>
                
                <div class="calc-content" id="calc-image">
                    <h4>Image File Size Calculator</h4>
                    <p class="formula">File size = Width × Height × Colour Depth</p>
                    
                    <div class="calc-inputs">
                        <div class="calc-row">
                            <label>Width (pixels):</label>
                            <input type="number" id="img-width" value="1920" min="1" oninput="ToolsView.calcImageSize()">
                        </div>
                        <div class="calc-row">
                            <label>Height (pixels):</label>
                            <input type="number" id="img-height" value="1080" min="1" oninput="ToolsView.calcImageSize()">
                        </div>
                        <div class="calc-row">
                            <label>Colour Depth (bits):</label>
                            <select id="img-depth" onchange="ToolsView.calcImageSize()">
                                <option value="1">1-bit (Black & White)</option>
                                <option value="8">8-bit (256 colours)</option>
                                <option value="16">16-bit (65,536 colours)</option>
                                <option value="24" selected>24-bit (True colour)</option>
                                <option value="32">32-bit (True colour + alpha)</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="calc-result" id="img-result">
                        <!-- Result shown here -->
                    </div>
                </div>
                
                <div class="calc-content hidden" id="calc-sound">
                    <h4>Sound File Size Calculator</h4>
                    <p class="formula">File size = Sample Rate × Bit Depth × Channels × Duration</p>
                    
                    <div class="calc-inputs">
                        <div class="calc-row">
                            <label>Sample Rate (Hz):</label>
                            <select id="sound-rate" onchange="ToolsView.calcSoundSize()">
                                <option value="8000">8,000 Hz (Phone quality)</option>
                                <option value="22050">22,050 Hz (Radio quality)</option>
                                <option value="44100" selected>44,100 Hz (CD quality)</option>
                                <option value="48000">48,000 Hz (DVD quality)</option>
                                <option value="96000">96,000 Hz (Studio quality)</option>
                            </select>
                        </div>
                        <div class="calc-row">
                            <label>Bit Depth:</label>
                            <select id="sound-depth" onchange="ToolsView.calcSoundSize()">
                                <option value="8">8-bit</option>
                                <option value="16" selected>16-bit (CD quality)</option>
                                <option value="24">24-bit (Studio)</option>
                            </select>
                        </div>
                        <div class="calc-row">
                            <label>Channels:</label>
                            <select id="sound-channels" onchange="ToolsView.calcSoundSize()">
                                <option value="1">Mono (1 channel)</option>
                                <option value="2" selected>Stereo (2 channels)</option>
                            </select>
                        </div>
                        <div class="calc-row">
                            <label>Duration (seconds):</label>
                            <input type="number" id="sound-duration" value="180" min="1" oninput="ToolsView.calcSoundSize()">
                        </div>
                    </div>
                    
                    <div class="calc-result" id="sound-result">
                        <!-- Result shown here -->
                    </div>
                </div>
            </div>
        `;
    },

    switchCalcTab: (tab, btn) => {
        document.querySelectorAll('.calc-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.calc-content').forEach(c => c.classList.add('hidden'));
        
        btn.classList.add('active');
        document.getElementById(`calc-${tab}`).classList.remove('hidden');
        
        if (tab === 'image') ToolsView.calcImageSize();
        if (tab === 'sound') ToolsView.calcSoundSize();
    },

    calcImageSize: () => {
        const width = parseInt(document.getElementById('img-width').value) || 0;
        const height = parseInt(document.getElementById('img-height').value) || 0;
        const depth = parseInt(document.getElementById('img-depth').value);
        
        const totalPixels = width * height;
        const bits = totalPixels * depth;
        const bytes = bits / 8;
        const kb = bytes / 1024;
        const mb = kb / 1024;
        
        document.getElementById('img-result').innerHTML = `
            <div class="result-breakdown">
                <h4>📊 Calculation</h4>
                <p>Total pixels: ${width.toLocaleString()} × ${height.toLocaleString()} = <strong>${totalPixels.toLocaleString()}</strong></p>
                <p>File size in bits: ${totalPixels.toLocaleString()} × ${depth} = <strong>${bits.toLocaleString()} bits</strong></p>
                <p>File size in bytes: ${bits.toLocaleString()} ÷ 8 = <strong>${bytes.toLocaleString()} bytes</strong></p>
            </div>
            <div class="result-final">
                <p><strong>${kb.toFixed(2)} KB</strong> (${bytes.toLocaleString()} bytes)</p>
                ${mb >= 1 ? `<p><strong>${mb.toFixed(2)} MB</strong></p>` : ''}
            </div>
            <div class="result-note">
                <p>💡 This is the uncompressed file size. Actual image files (JPEG, PNG) are smaller due to compression.</p>
            </div>
        `;
    },

    calcSoundSize: () => {
        const rate = parseInt(document.getElementById('sound-rate').value);
        const depth = parseInt(document.getElementById('sound-depth').value);
        const channels = parseInt(document.getElementById('sound-channels').value);
        const duration = parseInt(document.getElementById('sound-duration').value) || 0;
        
        const bits = rate * depth * channels * duration;
        const bytes = bits / 8;
        const kb = bytes / 1024;
        const mb = kb / 1024;
        
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        const durationStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
        
        document.getElementById('sound-result').innerHTML = `
            <div class="result-breakdown">
                <h4>📊 Calculation</h4>
                <p>Duration: ${durationStr}</p>
                <p>File size = ${rate.toLocaleString()} × ${depth} × ${channels} × ${duration}</p>
                <p>= <strong>${bits.toLocaleString()} bits</strong></p>
                <p>= <strong>${bytes.toLocaleString()} bytes</strong></p>
            </div>
            <div class="result-final">
                <p><strong>${mb.toFixed(2)} MB</strong></p>
            </div>
            <div class="result-note">
                <p>💡 This is uncompressed (WAV) size. MP3 compression reduces this by ~90%.</p>
            </div>
        `;
    },

    // ==================== LOGIC GATES ====================
    renderLogicGates: () => {
        return `
            <div class="tool-panel logic-gates">
                <h3>⚡ Logic Gates</h3>
                
                <div class="gate-selector">
                    <button class="gate-btn active" onclick="ToolsView.selectGate('AND', this)">AND</button>
                    <button class="gate-btn" onclick="ToolsView.selectGate('OR', this)">OR</button>
                    <button class="gate-btn" onclick="ToolsView.selectGate('NOT', this)">NOT</button>
                    <button class="gate-btn" onclick="ToolsView.selectGate('NAND', this)">NAND</button>
                    <button class="gate-btn" onclick="ToolsView.selectGate('NOR', this)">NOR</button>
                    <button class="gate-btn" onclick="ToolsView.selectGate('XOR', this)">XOR</button>
                </div>
                
                <div class="gate-workspace">
                    <div class="gate-inputs">
                        <div class="input-toggle">
                            <label>Input A</label>
                            <button class="toggle-btn" id="input-a" onclick="ToolsView.toggleInput('a')">0</button>
                        </div>
                        <div class="input-toggle" id="input-b-container">
                            <label>Input B</label>
                            <button class="toggle-btn" id="input-b" onclick="ToolsView.toggleInput('b')">0</button>
                        </div>
                    </div>
                    
                    <div class="gate-output">
                        <span class="output-label">Output</span>
                        <span class="output-value" id="gate-output">0</span>
                    </div>
                </div>
                
                <div class="truth-table" id="truth-table">
                    <!-- Truth table rendered here -->
                </div>
            </div>
        `;
    },

    currentGate: 'AND',
    inputA: 0,
    inputB: 0,

    selectGate: (gate, btn) => {
        ToolsView.currentGate = gate;
        document.querySelectorAll('.gate-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        document.getElementById('input-b-container').style.display = gate === 'NOT' ? 'none' : 'flex';
        
        ToolsView.updateGateOutput();
        ToolsView.renderTruthTable();
    },

    toggleInput: (input) => {
        if (input === 'a') {
            ToolsView.inputA = ToolsView.inputA ? 0 : 1;
            document.getElementById('input-a').textContent = ToolsView.inputA;
            document.getElementById('input-a').classList.toggle('active', ToolsView.inputA);
        } else {
            ToolsView.inputB = ToolsView.inputB ? 0 : 1;
            document.getElementById('input-b').textContent = ToolsView.inputB;
            document.getElementById('input-b').classList.toggle('active', ToolsView.inputB);
        }
        ToolsView.updateGateOutput();
    },

    updateGateOutput: () => {
        const a = ToolsView.inputA;
        const b = ToolsView.inputB;
        let output;

        switch(ToolsView.currentGate) {
            case 'AND': output = a & b; break;
            case 'OR': output = a | b; break;
            case 'NOT': output = a ? 0 : 1; break;
            case 'NAND': output = (a & b) ? 0 : 1; break;
            case 'NOR': output = (a | b) ? 0 : 1; break;
            case 'XOR': output = a ^ b; break;
        }

        const outputEl = document.getElementById('gate-output');
        outputEl.textContent = output;
        outputEl.classList.toggle('active', output === 1);
    },

    renderTruthTable: () => {
        const gate = ToolsView.currentGate;
        const isUnary = gate === 'NOT';
        
        let rows;
        if (isUnary) {
            rows = [[0, 1], [1, 0]];
        } else {
            const calc = (a, b) => {
                switch(gate) {
                    case 'AND': return a & b;
                    case 'OR': return a | b;
                    case 'NAND': return (a & b) ? 0 : 1;
                    case 'NOR': return (a | b) ? 0 : 1;
                    case 'XOR': return a ^ b;
                }
            };
            rows = [
                [0, 0, calc(0, 0)],
                [0, 1, calc(0, 1)],
                [1, 0, calc(1, 0)],
                [1, 1, calc(1, 1)]
            ];
        }

        document.getElementById('truth-table').innerHTML = `
            <h4>Truth Table: ${gate}</h4>
            <table>
                <tr>
                    <th>A</th>
                    ${isUnary ? '' : '<th>B</th>'}
                    <th>Output</th>
                </tr>
                ${rows.map(row => `
                    <tr>
                        ${row.map(v => `<td class="${v ? 'high' : ''}">${v}</td>`).join('')}
                    </tr>
                `).join('')}
            </table>
        `;
    },

    // ==================== ALGORITHM VISUALIZER ====================
    renderAlgorithmVisualizer: () => {
        return `
            <div class="tool-panel algorithm-viz">
                <h3>📊 Algorithm Visualizer</h3>
                
                <div class="viz-controls">
                    <select id="algorithm-select">
                        <option value="bubble">Bubble Sort</option>
                        <option value="linear">Linear Search</option>
                        <option value="binary">Binary Search</option>
                    </select>
                    <button class="btn btn-secondary" onclick="ToolsView.generateArray()">New Array</button>
                    <button class="btn btn-primary" id="run-btn" onclick="ToolsView.runAlgorithm()">Run</button>
                    <button class="btn btn-danger hidden" id="stop-btn" onclick="ToolsView.stopAlgorithm()">Stop</button>
                    <input type="range" id="speed-slider" min="1" max="10" value="5">
                    <span>Speed</span>
                </div>
                
                <div class="viz-display" id="viz-display">
                    <!-- Visualization bars rendered here -->
                </div>
                
                <div class="viz-status" id="viz-status">
                    Click "Run" to start visualization
                </div>
            </div>
        `;
    },

    vizArray: [],
    vizRunning: false,

    initAlgorithmVisualizer: () => {
        ToolsView.generateArray();
    },

    generateArray: () => {
        ToolsView.vizArray = Array.from({length: 20}, () => Math.floor(Math.random() * 100) + 10);
        ToolsView.renderVizArray();
    },

    renderVizArray: (highlights = {}) => {
        const display = document.getElementById('viz-display');
        if (!display) return;
        
        const maxVal = Math.max(...ToolsView.vizArray);
        display.innerHTML = ToolsView.vizArray.map((val, i) => {
            const height = (val / maxVal) * 100;
            let className = 'viz-bar';
            if (highlights.comparing?.includes(i)) className += ' comparing';
            if (highlights.sorted?.includes(i)) className += ' sorted';
            if (highlights.found === i) className += ' found';
            return `<div class="${className}" style="height: ${height}%"><span>${val}</span></div>`;
        }).join('');
    },

    runAlgorithm: async () => {
        if (ToolsView.vizRunning) return;
        ToolsView.vizRunning = true;
        
        // Toggle button visibility
        const runBtn = document.getElementById('run-btn');
        const stopBtn = document.getElementById('stop-btn');
        if (runBtn) runBtn.classList.add('hidden');
        if (stopBtn) stopBtn.classList.remove('hidden');
        
        const algorithm = document.getElementById('algorithm-select').value;
        const speed = 11 - document.getElementById('speed-slider').value;
        const delay = speed * 50;

        switch(algorithm) {
            case 'bubble':
                await ToolsView.bubbleSortViz(delay);
                break;
            case 'linear':
                await ToolsView.linearSearchViz(delay);
                break;
            case 'binary':
                ToolsView.vizArray.sort((a, b) => a - b);
                ToolsView.renderVizArray();
                await Helpers.sleep(500);
                await ToolsView.binarySearchViz(delay);
                break;
        }
        
        ToolsView.vizRunning = false;
        
        // Restore button visibility
        if (runBtn) runBtn.classList.remove('hidden');
        if (stopBtn) stopBtn.classList.add('hidden');
    },

    stopAlgorithm: () => {
        ToolsView.vizRunning = false;
        const statusEl = document.getElementById('viz-status');
        if (statusEl) {
            statusEl.textContent = 'Stopped';
        }
        // runAlgorithm brings the Run button back once the last step has ended.
        // Bringing it back here let a second run start while the first carried on.
    },

    bubbleSortViz: async (delay) => {
        const arr = [...ToolsView.vizArray];
        const n = arr.length;
        
        for (let i = 0; i < n - 1; i++) {
            if (!ToolsView.vizRunning) return;
            for (let j = 0; j < n - i - 1; j++) {
                if (!ToolsView.vizRunning) return;
                ToolsView.vizArray = [...arr];
                ToolsView.renderVizArray({comparing: [j, j+1]});
                document.getElementById('viz-status').textContent = `Comparing positions ${j} and ${j+1}`;
                await Helpers.sleep(delay);
                
                if (arr[j] > arr[j + 1]) {
                    [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                    ToolsView.vizArray = [...arr];
                    ToolsView.renderVizArray({comparing: [j, j+1]});
                    await Helpers.sleep(delay);
                }
            }
        }
        
        ToolsView.vizArray = arr;
        ToolsView.renderVizArray({sorted: arr.map((_, i) => i)});
        document.getElementById('viz-status').textContent = 'Sorted!';
    },

    linearSearchViz: async (delay) => {
        const target = ToolsView.vizArray[Math.floor(Math.random() * ToolsView.vizArray.length)];
        document.getElementById('viz-status').textContent = `Searching for ${target}...`;
        
        for (let i = 0; i < ToolsView.vizArray.length; i++) {
            if (!ToolsView.vizRunning) return;
            ToolsView.renderVizArray({comparing: [i]});
            await Helpers.sleep(delay);
            
            if (ToolsView.vizArray[i] === target) {
                ToolsView.renderVizArray({found: i});
                document.getElementById('viz-status').textContent = `Found ${target} at position ${i}!`;
                return;
            }
        }
        document.getElementById('viz-status').textContent = `${target} not found`;
    },

    binarySearchViz: async (delay) => {
        const target = ToolsView.vizArray[Math.floor(Math.random() * ToolsView.vizArray.length)];
        document.getElementById('viz-status').textContent = `Binary search for ${target}...`;
        
        let low = 0, high = ToolsView.vizArray.length - 1;
        
        while (low <= high) {
            if (!ToolsView.vizRunning) return;
            const mid = Math.floor((low + high) / 2);
            ToolsView.renderVizArray({comparing: [mid]});
            await Helpers.sleep(delay * 2);
            
            if (ToolsView.vizArray[mid] === target) {
                ToolsView.renderVizArray({found: mid});
                document.getElementById('viz-status').textContent = `Found ${target} at position ${mid}!`;
                return;
            } else if (ToolsView.vizArray[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        document.getElementById('viz-status').textContent = `${target} not found`;
    },

    // ==================== ASCII TABLE ====================
    renderASCIITable: () => {
        const printable = [];
        for (let i = 32; i < 127; i++) {
            printable.push({ code: i, char: String.fromCharCode(i) });
        }

        return `
            <div class="tool-panel ascii-table">
                <h3>📝 ASCII Table</h3>
                
                <div class="ascii-lookup">
                    <input type="text" id="ascii-input" placeholder="Enter character or code" 
                           oninput="ToolsView.lookupASCII(this.value)">
                    <div class="ascii-result" id="ascii-result">
                        Enter a character to see its ASCII code, or a number to see the character
                    </div>
                </div>
                
                <div class="ascii-grid">
                    ${printable.map(item => `
                        <div class="ascii-cell" onclick="ToolsView.showASCII(${item.code})">
                            <span class="char">${item.char === ' ' ? 'SPC' : item.char}</span>
                            <span class="code">${item.code}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="ascii-info">
                    <p><strong>Key ranges:</strong> A-Z: 65-90 | a-z: 97-122 | 0-9: 48-57</p>
                </div>
            </div>
        `;
    },

    lookupASCII: (value) => {
        const result = document.getElementById('ascii-result');
        if (!value) {
            result.textContent = 'Enter a character to see its ASCII code';
            return;
        }

        if (/^\d+$/.test(value)) {
            const code = parseInt(value);
            if (code >= 0 && code <= 127) {
                const char = code === 32 ? 'Space' : String.fromCharCode(code);
                // Use textContent for the character display to prevent XSS
                result.innerHTML = `ASCII ${code} = <strong>"</strong><span id="ascii-char"></span><strong>"</strong>`;
                document.getElementById('ascii-char').textContent = char;
            } else {
                result.textContent = 'ASCII codes range from 0-127';
            }
        } else {
            const code = value.charCodeAt(0);
            // Use textContent for the character display to prevent XSS
            result.innerHTML = `"<span id="ascii-char"></span>" = ASCII <strong>${code}</strong> (binary: ${code.toString(2).padStart(7, '0')})`;
            document.getElementById('ascii-char').textContent = value[0];
        }
    },

    showASCII: (code) => {
        document.getElementById('ascii-input').value = code;
        ToolsView.lookupASCII(code.toString());
    },

    // ==================== CIPHER TOOL ====================
    renderCipherTool: () => {
        return `
            <div class="tool-panel cipher-tool">
                <h3>🔐 Encryption Ciphers</h3>
                
                <div class="cipher-info">
                    <p>Practice the encryption methods required for Edexcel International GCSE 4CP0</p>
                </div>
                
                <div class="cipher-tabs">
                    <button class="cipher-tab active" onclick="ToolsView.switchCipherTab('caesar', this)">Caesar Cipher</button>
                    <button class="cipher-tab" onclick="ToolsView.switchCipherTab('vigenere', this)">Vigenère Cipher</button>
                </div>
                
                <!-- Caesar Cipher -->
                <div class="cipher-content" id="cipher-caesar">
                    <div class="cipher-explanation">
                        <h4>📚 How Caesar Cipher Works</h4>
                        <p>Each letter is shifted by a fixed number of positions in the alphabet.</p>
                        <ul>
                            <li><strong>Shift 3:</strong> A → D, B → E, C → F, ... Z → C</li>
                            <li>Named after Julius Caesar who used shift of 3</li>
                            <li>Easy to break - only 25 possible keys!</li>
                        </ul>
                    </div>
                    
                    <div class="cipher-inputs">
                        <div class="input-group">
                            <label>Plaintext:</label>
                            <input type="text" id="caesar-plain" placeholder="Enter text to encrypt"
                                   oninput="ToolsView.applyCaesar()">
                        </div>
                        <div class="input-group">
                            <label>Shift (1-25):</label>
                            <input type="number" id="caesar-shift" value="3" min="1" max="25"
                                   oninput="ToolsView.applyCaesar()">
                        </div>
                        <div class="input-group">
                            <label>Ciphertext:</label>
                            <input type="text" id="caesar-cipher" readonly>
                        </div>
                    </div>
                    
                    <div class="cipher-working" id="caesar-working">
                        <h4>📝 Working</h4>
                        <div class="working-steps">Enter text to see step-by-step working</div>
                    </div>
                    
                    <div class="cipher-alphabet">
                        <h4>Shifted Alphabet (Shift: <span id="shift-display">3</span>)</h4>
                        <div class="alphabet-row" id="alphabet-plain">A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</div>
                        <div class="alphabet-arrow">↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓</div>
                        <div class="alphabet-row shifted" id="alphabet-shifted">D E F G H I J K L M N O P Q R S T U V W X Y Z A B C</div>
                    </div>
                </div>
                
                <!-- Vigenère Cipher -->
                <div class="cipher-content hidden" id="cipher-vigenere">
                    <div class="cipher-explanation">
                        <h4>📚 How Vigenère Cipher Works</h4>
                        <p>Uses a keyword to apply different shifts to each letter - much stronger than Caesar!</p>
                        <ul>
                            <li>Each letter in keyword = a different shift amount (A=0, B=1, ... Z=25)</li>
                            <li>Keyword repeats to match plaintext length</li>
                            <li>Example: KEY → shifts of 10, 4, 24 repeating</li>
                        </ul>
                    </div>
                    
                    <div class="cipher-inputs">
                        <div class="input-group">
                            <label>Plaintext:</label>
                            <input type="text" id="vigenere-plain" placeholder="Enter text to encrypt"
                                   oninput="ToolsView.applyVigenere()">
                        </div>
                        <div class="input-group">
                            <label>Keyword:</label>
                            <input type="text" id="vigenere-key" placeholder="e.g., KEY" value="KEY"
                                   oninput="ToolsView.applyVigenere()">
                        </div>
                        <div class="input-group">
                            <label>Ciphertext:</label>
                            <input type="text" id="vigenere-cipher" readonly>
                        </div>
                    </div>
                    
                    <div class="cipher-working" id="vigenere-working">
                        <h4>📝 Step-by-Step Working</h4>
                        <div class="working-steps">Enter text and keyword to see working</div>
                    </div>
                    
                    <div class="key-values" id="key-values">
                        <h4>Keyword Letter Values</h4>
                        <div class="key-display">K=10, E=4, Y=24</div>
                    </div>
                </div>
            </div>
        `;
    },

    switchCipherTab: (tab, btn) => {
        document.querySelectorAll('.cipher-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.cipher-content').forEach(c => c.classList.add('hidden'));
        btn.classList.add('active');
        document.getElementById(`cipher-${tab}`).classList.remove('hidden');
    },

    applyCaesar: () => {
        const plain = document.getElementById('caesar-plain').value.toUpperCase();
        const shift = parseInt(document.getElementById('caesar-shift').value) || 3;
        
        // Update shifted alphabet display
        document.getElementById('shift-display').textContent = shift;
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const shifted = alphabet.slice(shift) + alphabet.slice(0, shift);
        document.getElementById('alphabet-shifted').textContent = shifted.split('').join(' ');
        
        let cipher = '';
        let working = [];
        
        for (let char of plain) {
            if (/[A-Z]/.test(char)) {
                const pos = char.charCodeAt(0) - 65;
                const newPos = (pos + shift) % 26;
                const newChar = String.fromCharCode(newPos + 65);
                cipher += newChar;
                working.push(`${Helpers.escapeHtml(char)}(${pos}) + ${shift} = ${newPos} → ${newChar}`);
            } else {
                cipher += char;
                working.push(`${Helpers.escapeHtml(char)} (not a letter, unchanged)`);
            }
        }
        
        document.getElementById('caesar-cipher').value = cipher;
        document.getElementById('caesar-working').querySelector('.working-steps').innerHTML = 
            working.length ? working.join('<br>') : 'Enter text to see step-by-step working';
    },

    applyVigenere: () => {
        const plain = document.getElementById('vigenere-plain').value.toUpperCase();
        const key = document.getElementById('vigenere-key').value.toUpperCase().replace(/[^A-Z]/g, '');
        
        if (!key) {
            document.getElementById('vigenere-cipher').value = '';
            return;
        }
        
        // Display key values
        const keyValues = key.split('').map(c => `${c}=${c.charCodeAt(0) - 65}`).join(', ');
        document.getElementById('key-values').querySelector('.key-display').textContent = keyValues;
        
        let cipher = '';
        let working = [];
        let keyIndex = 0;
        
        for (let char of plain) {
            if (/[A-Z]/.test(char)) {
                const plainPos = char.charCodeAt(0) - 65;
                const keyChar = key[keyIndex % key.length];
                const keyPos = keyChar.charCodeAt(0) - 65;
                const newPos = (plainPos + keyPos) % 26;
                const newChar = String.fromCharCode(newPos + 65);
                cipher += newChar;
                working.push(`${Helpers.escapeHtml(char)}(${plainPos}) + ${keyChar}(${keyPos}) = ${plainPos + keyPos}${plainPos + keyPos >= 26 ? ' mod 26 = ' + newPos : ''} → ${newChar}`);
                keyIndex++;
            } else {
                cipher += char;
            }
        }
        
        document.getElementById('vigenere-cipher').value = cipher;
        document.getElementById('vigenere-working').querySelector('.working-steps').innerHTML = 
            working.length ? working.join('<br>') : 'Enter text and keyword to see working';
    },

    // ==================== TRACE TABLE CREATOR ====================
    renderTraceTable: () => {
        return `
            <div class="tool-panel trace-table-tool">
                <h3>📋 Trace Table Creator</h3>
                
                <div class="trace-explanation">
                    <h4>📚 What is a Trace Table?</h4>
                    <p>A trace table tracks how variable values change as a program executes. 
                       Each row represents one step of execution.</p>
                    <ul>
                        <li>Columns = Variables in the program</li>
                        <li>Rows = Each step/iteration</li>
                        <li>Used to debug programs and predict output</li>
                    </ul>
                </div>
                
                <div class="trace-examples">
                    <h4>Practice Examples</h4>
                    <select id="trace-example" onchange="ToolsView.loadTraceExample()">
                        <option value="">Select an example...</option>
                        <option value="counter">Counter Loop</option>
                        <option value="total">Running Total</option>
                        <option value="factorial">Factorial</option>
                        <option value="search">Linear Search</option>
                        <option value="bubble">Bubble Sort (1 pass)</option>
                    </select>
                </div>
                
                <div class="trace-content" id="trace-content">
                    <div class="trace-placeholder">
                        <p>Select an example above to practice trace tables</p>
                    </div>
                </div>
            </div>
        `;
    },

    loadTraceExample: () => {
        const example = document.getElementById('trace-example').value;
        const content = document.getElementById('trace-content');
        
        const examples = {
            counter: {
                title: 'Counter Loop',
                code: `SET count TO 0
FOR i FROM 1 TO 5 DO
    SET count TO count + i
END FOR
SEND count TO DISPLAY`,
                variables: ['i', 'count'],
                steps: [
                    ['-', '0'],
                    ['1', '1'],
                    ['2', '3'],
                    ['3', '6'],
                    ['4', '10'],
                    ['5', '15']
                ],
                output: '15',
                explanation: 'count accumulates 1+2+3+4+5 = 15'
            },
            total: {
                title: 'Running Total',
                code: `SET total TO 0
SET numbers TO [3, 7, 2, 8]
FOR i FROM 0 TO 3 DO
    SET total TO total + numbers[i]
END FOR
SEND total TO DISPLAY`,
                variables: ['i', 'numbers[i]', 'total'],
                steps: [
                    ['-', '-', '0'],
                    ['0', '3', '3'],
                    ['1', '7', '10'],
                    ['2', '2', '12'],
                    ['3', '8', '20']
                ],
                output: '20',
                explanation: 'Adds all elements: 3+7+2+8 = 20'
            },
            factorial: {
                title: 'Factorial (5!)',
                code: `SET n TO 5
SET result TO 1
FOR i FROM 1 TO n DO
    SET result TO result * i
END FOR
SEND result TO DISPLAY`,
                variables: ['i', 'result'],
                steps: [
                    ['-', '1'],
                    ['1', '1'],
                    ['2', '2'],
                    ['3', '6'],
                    ['4', '24'],
                    ['5', '120']
                ],
                output: '120',
                explanation: '5! = 1×1×2×3×4×5 = 120'
            },
            search: {
                title: 'Linear Search for 7',
                code: `SET list TO [4, 2, 7, 1, 9]
SET target TO 7
SET found TO FALSE
FOR i FROM 0 TO 4 DO
    IF list[i] = target THEN
        SET found TO TRUE
        SEND 'Found at ' & i TO DISPLAY
    END IF
END FOR`,
                variables: ['i', 'list[i]', 'list[i]=target?', 'found'],
                steps: [
                    ['-', '-', '-', 'FALSE'],
                    ['0', '4', 'NO', 'FALSE'],
                    ['1', '2', 'NO', 'FALSE'],
                    ['2', '7', 'YES ✓', 'TRUE'],
                    ['3', '1', 'NO', 'TRUE'],
                    ['4', '9', 'NO', 'TRUE']
                ],
                output: 'Found at 2',
                explanation: 'Target 7 found at index 2'
            },
            bubble: {
                title: 'Bubble Sort - First Pass',
                code: `SET list TO [5, 2, 8, 1, 9]
# First pass only
FOR j FROM 0 TO 3 DO
    IF list[j] > list[j + 1] THEN
        SET temp TO list[j]
        SET list[j] TO list[j + 1]
        SET list[j + 1] TO temp
    END IF
END FOR`,
                variables: ['j', 'list[j]', 'list[j+1]', 'Swap?', 'List after'],
                steps: [
                    ['-', '-', '-', '-', '[5,2,8,1,9]'],
                    ['0', '5', '2', 'YES', '[2,5,8,1,9]'],
                    ['1', '5', '8', 'NO', '[2,5,8,1,9]'],
                    ['2', '8', '1', 'YES', '[2,5,1,8,9]'],
                    ['3', '8', '9', 'NO', '[2,5,1,8,9]']
                ],
                output: '[2,5,1,8,9]',
                explanation: 'After 1 pass, largest (9) is in correct position'
            }
        };
        
        if (!example || !examples[example]) {
            content.innerHTML = '<div class="trace-placeholder"><p>Select an example above</p></div>';
            return;
        }
        
        const ex = examples[example];
        content.innerHTML = `
            <div class="trace-example-content">
                <h4>${ex.title}</h4>
                
                <div class="trace-code">
                    <h5>Code:</h5>
                    <pre><code>${Helpers.escapeHtml(ex.code)}</code></pre>
                </div>
                
                <div class="trace-table-container">
                    <h5>Trace Table:</h5>
                    <table class="trace-table">
                        <tr>
                            <th>Step</th>
                            ${ex.variables.map(v => `<th>${v}</th>`).join('')}
                        </tr>
                        ${ex.steps.map((step, i) => `
                            <tr>
                                <td>${i === 0 ? 'Init' : i}</td>
                                ${step.map(val => `<td>${val}</td>`).join('')}
                            </tr>
                        `).join('')}
                    </table>
                </div>
                
                <div class="trace-output">
                    <h5>Output: <strong>${ex.output}</strong></h5>
                    <p class="trace-explanation">${ex.explanation}</p>
                </div>
            </div>
        `;
    }
};
