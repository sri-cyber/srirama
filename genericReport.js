import { LightningElement, track, api } from 'lwc';

export default class GenericReport extends LightningElement {
    @track tableData = [];
    @track dynamicColumns = [];
    @track errorMessage = '';
    @track isLoading = false;
    
    // Filter properties
    @track fromDate = '';
    @track endDate = '';
    @track region = '';
    @track contactName = '';
    @track passportNumber = '';
    @track email = '';
    @track accountId = '';
    @track jobId = '';
    
    // Configuration properties
    @track selectedObjects = [];
    @track objectFieldData = [];
    @track regionOptions = [];
    @track objectOptions = [];
    
    // Lookup visibility flags
    @track isAccountLookupVisible = true;
    @track isJobLookupVisible = true;
    
    // Computed property for download button
    get isDownloadDisabled() {
        return !this.tableData || this.tableData.length === 0;
    }

    connectedCallback() {
        // Initialize horizontal scrollbar synchronization after component renders
        this.initializeScrollbarSync();
    }

    renderedCallback() {
        // Ensure scrollbar sync is maintained after each render
        this.syncHorizontalScrollbars();
    }

    /**
     * Initialize horizontal scrollbar synchronization
     * This ensures the custom scrollbar track mirrors the table scrolling
     */
    initializeScrollbarSync() {
        // Use setTimeout to ensure DOM is fully rendered
        setTimeout(() => {
            this.syncHorizontalScrollbars();
            this.addScrollEventListeners();
        }, 100);
    }

    /**
     * Add event listeners for scroll synchronization
     */
    addScrollEventListeners() {
        const tableWrapper = this.template.querySelector('.table-wrapper');
        const scrollbarTrack = this.template.querySelector('.horizontal-scrollbar-track');
        const scrollbarThumb = this.template.querySelector('.horizontal-scrollbar-thumb');

        if (tableWrapper && scrollbarTrack && scrollbarThumb) {
            // Sync scrollbar when table is scrolled
            tableWrapper.addEventListener('scroll', () => {
                this.updateCustomScrollbar(tableWrapper, scrollbarThumb);
            });

            // Handle clicks on scrollbar track
            scrollbarTrack.addEventListener('click', (event) => {
                this.handleScrollbarClick(event, tableWrapper, scrollbarTrack);
            });

            // Handle scrollbar thumb dragging
            this.addScrollbarDragHandlers(scrollbarThumb, tableWrapper);
        }
    }

    /**
     * Synchronize the horizontal scrollbars
     */
    syncHorizontalScrollbars() {
        const tableWrapper = this.template.querySelector('.table-wrapper');
        const scrollbarThumb = this.template.querySelector('.horizontal-scrollbar-thumb');

        if (tableWrapper && scrollbarThumb) {
            this.updateCustomScrollbar(tableWrapper, scrollbarThumb);
        }
    }

    /**
     * Update custom scrollbar position and size
     */
    updateCustomScrollbar(tableWrapper, scrollbarThumb) {
        const scrollLeft = tableWrapper.scrollLeft;
        const scrollWidth = tableWrapper.scrollWidth;
        const clientWidth = tableWrapper.clientWidth;
        
        // Calculate scrollbar thumb width and position
        const thumbWidth = Math.max((clientWidth / scrollWidth) * 100, 10); // Minimum 10% width
        const thumbPosition = (scrollLeft / (scrollWidth - clientWidth)) * (100 - thumbWidth);
        
        // Update thumb styles
        scrollbarThumb.style.width = `${thumbWidth}%`;
        scrollbarThumb.style.left = `${thumbPosition}%`;
        
        // Show/hide scrollbar based on content overflow
        const scrollbarTrack = this.template.querySelector('.horizontal-scrollbar-track');
        if (scrollbarTrack) {
            scrollbarTrack.style.display = scrollWidth > clientWidth ? 'block' : 'none';
        }
    }

    /**
     * Handle clicks on scrollbar track
     */
    handleScrollbarClick(event, tableWrapper, scrollbarTrack) {
        const rect = scrollbarTrack.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const trackWidth = rect.width;
        const scrollPercentage = clickX / trackWidth;
        
        const maxScrollLeft = tableWrapper.scrollWidth - tableWrapper.clientWidth;
        tableWrapper.scrollLeft = scrollPercentage * maxScrollLeft;
    }

    /**
     * Add drag handlers for scrollbar thumb
     */
    addScrollbarDragHandlers(scrollbarThumb, tableWrapper) {
        let isDragging = false;
        let startX = 0;
        let startScrollLeft = 0;

        scrollbarThumb.addEventListener('mousedown', (event) => {
            isDragging = true;
            startX = event.clientX;
            startScrollLeft = tableWrapper.scrollLeft;
            scrollbarThumb.style.cursor = 'grabbing';
            event.preventDefault();
        });

        document.addEventListener('mousemove', (event) => {
            if (!isDragging) return;

            const deltaX = event.clientX - startX;
            const scrollbarTrack = this.template.querySelector('.horizontal-scrollbar-track');
            const trackWidth = scrollbarTrack.getBoundingClientRect().width;
            const maxScrollLeft = tableWrapper.scrollWidth - tableWrapper.clientWidth;
            
            const scrollDelta = (deltaX / trackWidth) * maxScrollLeft;
            tableWrapper.scrollLeft = Math.max(0, Math.min(maxScrollLeft, startScrollLeft + scrollDelta));
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                scrollbarThumb.style.cursor = 'pointer';
            }
        });
    }

    /**
     * Handle input changes
     */
    handleChange(event) {
        const { name, value } = event.target;
        this[name] = value;
    }

    /**
     * Handle account lookup changes
     */
    handleAccountChange(event) {
        this.accountId = event.target.value;
    }

    /**
     * Handle job lookup changes
     */
    handleJobChange(event) {
        this.jobId = event.target.value;
    }

    /**
     * Handle object selection changes
     */
    handleObjectChange(event) {
        this.selectedObjects = event.detail.value;
        // Update object field data based on selection
        this.updateObjectFieldData();
    }

    /**
     * Handle field selection changes
     */
    handleFieldChange(event) {
        const objectName = event.target.dataset.objectName;
        const selectedFields = event.detail.value;
        
        this.objectFieldData = this.objectFieldData.map(obj => {
            if (obj.objectName === objectName) {
                return { ...obj, selectedFields };
            }
            return obj;
        });
    }

    /**
     * Handle object toggle for field selection
     */
    handleObjectToggle(event) {
        const objectName = event.target.dataset.objectName;
        
        this.objectFieldData = this.objectFieldData.map(obj => {
            if (obj.objectName === objectName) {
                return { ...obj, isExpanded: !obj.isExpanded };
            }
            return obj;
        });
    }

    /**
     * Update object field data based on selected objects
     */
    updateObjectFieldData() {
        // Implementation would depend on your specific data structure
        // This is a placeholder for the actual logic
        console.log('Updating object field data for:', this.selectedObjects);
    }

    /**
     * Handle search button click
     */
    handleSearch() {
        this.isLoading = true;
        this.errorMessage = '';
        
        try {
            // Implement your search logic here
            // This is a placeholder for the actual search implementation
            this.performSearch();
        } catch (error) {
            this.errorMessage = error.message;
            this.isLoading = false;
        }
    }

    /**
     * Perform the actual search
     */
    async performSearch() {
        try {
            // Placeholder for actual search implementation
            // Replace with your actual search logic
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Mock data for demonstration
            this.tableData = this.generateMockData();
            this.dynamicColumns = this.generateMockColumns();
            
            this.isLoading = false;
            
            // Reinitialize scrollbar sync after data load
            setTimeout(() => {
                this.initializeScrollbarSync();
            }, 100);
            
        } catch (error) {
            this.errorMessage = 'Failed to generate report: ' + error.message;
            this.isLoading = false;
        }
    }

    /**
     * Generate mock data for demonstration
     */
    generateMockData() {
        const mockData = [];
        for (let i = 1; i <= 250; i++) { // Generate 250 records to test scrolling
            mockData.push({
                serialNumber: i,
                contactName: `Contact ${i}`,
                contactNameLink: `/contact/${i}`,
                email: `contact${i}@example.com`,
                passport: `PP${String(i).padStart(6, '0')}`,
                region: `Region ${(i % 5) + 1}`,
                accountName: `Account ${Math.ceil(i / 10)}`,
                accountNameLink: `/account/${Math.ceil(i / 10)}`,
                jobName: `Job ${Math.ceil(i / 5)}`,
                jobNameLink: `/job/${Math.ceil(i / 5)}`,
                jobTitle: `Job Title ${(i % 10) + 1}`,
                fieldValues: this.generateMockFieldValues(i)
            });
        }
        return mockData;
    }

    /**
     * Generate mock field values
     */
    generateMockFieldValues(index) {
        return [
            { safeKey: `field1_${index}`, value: `Dynamic Field 1 Value ${index}`, link: null },
            { safeKey: `field2_${index}`, value: `Dynamic Field 2 Value ${index}`, link: `/record/${index}` },
            { safeKey: `field3_${index}`, value: `Dynamic Field 3 Value ${index}`, link: null },
            { safeKey: `field4_${index}`, value: `Dynamic Field 4 Value ${index}`, link: null },
            { safeKey: `field5_${index}`, value: `Dynamic Field 5 Value ${index}`, link: null }
        ];
    }

    /**
     * Generate mock columns
     */
    generateMockColumns() {
        return [
            { safeKey: 'field1', label: 'Dynamic Field 1' },
            { safeKey: 'field2', label: 'Dynamic Field 2' },
            { safeKey: 'field3', label: 'Dynamic Field 3' },
            { safeKey: 'field4', label: 'Dynamic Field 4' },
            { safeKey: 'field5', label: 'Dynamic Field 5' }
        ];
    }

    /**
     * Handle clear filters button click
     */
    handleClear() {
        // Reset all filter values
        this.fromDate = '';
        this.endDate = '';
        this.region = '';
        this.contactName = '';
        this.passportNumber = '';
        this.email = '';
        this.accountId = '';
        this.jobId = '';
        this.selectedObjects = [];
        this.objectFieldData = [];
        this.tableData = [];
        this.dynamicColumns = [];
        this.errorMessage = '';
    }

    /**
     * Handle download button click
     */
    handleDownload() {
        if (!this.tableData || this.tableData.length === 0) {
            return;
        }

        try {
            // Implement your download logic here
            // This could be CSV, Excel, PDF, etc.
            this.downloadCSV();
        } catch (error) {
            this.errorMessage = 'Failed to download report: ' + error.message;
        }
    }

    /**
     * Download data as CSV
     */
    downloadCSV() {
        // Create CSV content
        const headers = [
            'S No.', 'Contact Name', 'Email', 'Passport', 'Region', 
            'Account Name', 'Job Name', 'Job Title',
            ...this.dynamicColumns.map(col => col.label)
        ];

        const csvContent = [
            headers.join(','),
            ...this.tableData.map(row => [
                row.serialNumber,
                `"${row.contactName}"`,
                row.email,
                row.passport,
                `"${row.region}"`,
                `"${row.accountName}"`,
                `"${row.jobName}"`,
                `"${row.jobTitle}"`,
                ...row.fieldValues.map(field => `"${field.value}"`)
            ].join(','))
        ].join('\n');

        // Create and trigger download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `generic-report-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}