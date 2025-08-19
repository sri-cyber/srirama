import { LightningElement, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getCustomReportData from '@salesforce/apex/GenericReportControllerEnhancement.getCustomReportData';

export default class GenericReportControllerEnhancement extends LightningElement {
    @track fromDate = '';
    @track endDate = '';
    @track accountId = '';
    @track jobId = '';
    @track region = '';
    @track contactName = '';
    @track passportNumber = '';
    @track email = '';
    @track selectedObjects = [];
    @track selectedObjectFields = {};
    @track objectFieldData = [];
    @track tableData = [];
    @track isLoading = false;
    @track errorMessage = '';
    @track isAccountLookupVisible = true;
    @track isJobLookupVisible = true;
    @track dynamicColumns = [];

    // Object options for selection
    objectOptions = [
        { label: 'All', value: 'All' },
        { label: 'Job Applicant', value: 'Job Applicant' },
        { label: 'Interview', value: 'Interview' },
        { label: 'Offer', value: 'Offer' },
        { label: 'Candidate Document', value: 'Candidate Document' },
        { label: 'Assessment', value: 'Assessment' },
        { label: 'Visa Case', value: 'Visa Case' },
        { label: 'Payment', value: 'Payment' },
        { label: 'Travel', value: 'Travel' },
        { label: 'Feedback', value: 'Feedback' },
        { label: 'Onboarded', value: 'Onboarded' },
        { label: 'Invoice', value: 'Invoice' }
    ];

    // Region options for combobox
    regionOptions = [
        { label: 'Australia', value: 'Australia' },
        { label: 'Middle East', value: 'Middle East' },
        { label: 'Europe', value: 'Europe' },
        { label: 'HealthCare', value: 'HealthCare' }
    ];

    // Field mapping for objects
    fieldMapping = {
        'Job Applicant': [
            { label: 'Name', value: 'Name' },
            { label: 'Applicant Status', value: 'Stage_Value__c' },
            { label: 'Grooming Date', value: 'Grooming_Date__c' },
            { label: 'Grooming Feedback', value: 'Grooming_Feedback__c' }
        ],
        'Interview': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Interview Time', value: 'SCSCHAMPS__Interview_Time__c' },
            { label: 'Feedback', value: 'SCSCHAMPS__Interview_Feedback__c' }
        ],
        'Offer': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Accepted Date', value: 'SCSCHAMPS__Offer_Accepted_Date__c' },
            { label: 'Candidate Remarks', value: 'Candidate_Remarks__c' }
        ],
        'Candidate Document': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Submission Date', value: 'Submission_Date__c' },
            { label: 'Date of Received', value: 'Date_of_Received__c' },
            { label: 'Date of Return Receipt', value: 'Date_of_Return_Receipt__c' },
            { label: 'Details', value: 'Document_Details__c' },
            { label: 'Candidate Remarks', value: 'Candidate_Remarks__c' }
        ],
        'Assessment': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Assessment Score', value: 'English_Test_Score__c' },
            { label: 'Skill Assessment Status', value: 'Skill_Assessment_Status__c' },
            { label: 'Assessment Completion Date', value: 'Assessment_date_of_completion__c' },
            { label: 'English Test Completion Date', value: 'English_test_date_of_completion__c' },
            { label: 'Provider', value: 'Assessment_Provider__c' },
            { label: 'English Test Type', value: 'English_Test_Type__c' },
            { label: 'Working Country PCC_Status', value: 'Working_Country_PCC_Status__c' },
            { label: 'Home Country PCC_Status', value: 'PCC_Status__c' },
            { label: 'Candidate Remarks', value: 'Candidate_Remarks__c' }
        ],
        'Visa Case': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Received Date', value: 'Visa_Received_Date__c' },
            { label: 'Work Permit Received Date', value: 'Work_Permit_Received_Date__c' },
            { label: 'Candidate Remarks', value: 'Candidate_Remarks__c' }
        ],
        'Payment': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Candidate Remarks', value: 'Candidate_Remarks__c' }
        ],
        'Travel': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Date', value: 'Travel_Date__c' },
            { label: 'PNR Number', value: 'PNR_Number__c' },
            { label: 'Joined Date', value: 'Joined_Date__c' },
            { label: 'Candidate Remarks', value: 'Candidate_Remarks__c' }
        ],
        'Feedback': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Candidate Remarks', value: 'Candidate_Remarks__c' }
        ],
        'Onboarded': [
            { label: 'Name', value: 'Name' },
            { label: 'Status', value: 'Stage_Value__c' },
            { label: 'Joined Date', value: 'Joined_date__c' },
            { label: 'Candidate Remarks', value: 'Candidate_Remarks__c' }
        ],
        'Invoice': [
            { label: 'Name', value: 'Name' },
            { label: 'Number', value: 'Invoice_Number__c' },
            { label: 'Generated Date', value: 'Invoice_Generated_Date__c' },
            { label: 'Status', value: 'Invoice_Status__c' },
            { label: 'Sent Date', value: 'Invoice_Sent_Date__c' },
            { label: 'Realized Date', value: 'Invoice_Realized_Date__c' }
        ]
    };

    // Map of object names to their API names for hyperlink generation
    objectApiNames = {
        'Job Applicant': 'SCSCHAMPS__Job_Applicant__c',
        'Interview': 'SCSCHAMPS__Interview__c',
        'Offer': 'SCSCHAMPS__Appointment__c',
        'Candidate Document': 'SCSCHAMPS__Candidate_Document__c',
        'Assessment': 'SCSCHAMPS__Assessment__c',
        'Visa Case': 'SCSCHAMPS__Visa_Case__c',
        'Payment': 'SCSCHAMPS__Payment__c',
        'Travel': 'SCSCHAMPS__Travel__c',
        'Feedback': 'SCSCHAMPS__Feedback__c',
        'Onboarded': 'SCSCHAMPS__Onboarded__c',
        'Invoice': 'SCSCHAMPS__Invoice__c'
    };

    // Disable download button if no data
    get isDownloadDisabled() {
        return this.tableData.length === 0;
    }

    // Dynamic class for table scroll
    get computedTableClass() {
        return `slds-m-top_large results-container ${this.tableData.length >= 5 ? 'scrollable' : ''}`;
    }

    // Handle input changes for non-object fields
    handleChange(event) {
        const field = event.target.name;
        this[field] = event.target.value || '';
        console.log(`Updated ${field}:`, this[field]);
    }

    // Handle object selection
    handleObjectChange(event) {
        const newSelectedObjects = event.detail.value || [];
        if (newSelectedObjects.includes('All')) {
            this.selectedObjects = this.objectOptions
                .map(option => option.value)
                .filter(value => value !== 'All');
        } else {
            this.selectedObjects = newSelectedObjects;
        }
        console.log('Selected Objects:', this.selectedObjects);

        // Preserve existing selected fields
        const previousObjectFields = { ...this.selectedObjectFields };
        this.selectedObjectFields = {};
        this.objectFieldData = [];

        // Populate objectFieldData with all objects to maintain order
        this.objectOptions.forEach(option => {
            const obj = option.value;
            if (obj !== 'All') {
                const isSelected = this.selectedObjects.includes(obj);
                const selectedFields = isSelected ? (previousObjectFields[obj] || []) : [];
                if (isSelected) {
                    this.selectedObjectFields[obj] = selectedFields;
                }
                this.objectFieldData.push({
                    objectName: obj,
                    fieldOptions: this.fieldMapping[obj] || [],
                    selectedFields: selectedFields,
                    isSelected: isSelected,
                    isExpanded: isSelected
                });
            }
        });

        // Update dynamic columns
        this.updateDynamicColumns();
        console.log('Object Field Data:', JSON.stringify(this.objectFieldData));
        console.log('Selected Object Fields:', JSON.stringify(this.selectedObjectFields));
    }

    // Handle field selection for a specific object
    handleFieldChange(event) {
        const objectName = event.target.dataset.objectName;
        this.selectedObjectFields[objectName] = event.detail.value || [];

        // Update objectFieldData with selected fields
        this.objectFieldData = this.objectFieldData.map(objData => {
            if (objData.objectName === objectName) {
                return { ...objData, selectedFields: this.selectedObjectFields[objectName] };
            }
            return objData;
        });

        console.log(`Selected Fields for ${objectName}:`, this.selectedObjectFields[objectName]);
        console.log('Updated Object Field Data:', JSON.stringify(this.objectFieldData));

        // Update dynamic columns
        this.updateDynamicColumns();
    }

    // Toggle field expansion via hyperlink
    handleObjectToggle(event) {
        const objectName = event.target.dataset.objectName;
        this.objectFieldData = this.objectFieldData.map(objData => {
            if (objData.objectName === objectName) {
                return { ...objData, isExpanded: !objData.isExpanded };
            }
            return objData;
        });
    }

    // Update dynamic columns based on selected fields
    updateDynamicColumns() {
        this.dynamicColumns = [];
        for (let obj in this.selectedObjectFields) {
            this.selectedObjectFields[obj].forEach(field => {
                const fieldOption = this.fieldMapping[obj].find(opt => opt.value === field);
                if (fieldOption) {
                    const apiName = `${obj}.${field}`;
                    const safeKey = apiName.replace(/[\s.]/g, '_');
                    this.dynamicColumns.push({
                        label: `${obj}: ${fieldOption.label}`,
                        apiName: apiName,
                        fieldName: field,
                        safeKey: safeKey,
                        isNameField: field === 'Name' // Flag for all Name fields
                    });
                }
            });
        }
        console.log('Dynamic Columns:', JSON.stringify(this.dynamicColumns));
    }

    // Handle Account selection
    handleAccountChange(event) {
        this.accountId = event.detail.value && Array.isArray(event.detail.value) ? event.detail.value[0] : event.detail.value || '';
        this.isAccountLookupVisible = true;
        console.log('Selected Account ID:', this.accountId);
    }

    // Handle Job selection
    handleJobChange(event) {
        this.jobId = event.detail.value && Array.isArray(event.detail.value) ? event.detail.value[0] : event.detail.value || '';
        this.isJobLookupVisible = true;
        console.log('Selected Job ID:', this.jobId);
    }

    // Clear all filters
    handleClear() {
        this.fromDate = '';
        this.endDate = '';
        this.accountId = '';
        this.jobId = '';
        this.region = '';
        this.contactName = '';
        this.passportNumber = '';
        this.email = '';
        this.selectedObjects = [];
        this.selectedObjectFields = {};
        this.objectFieldData = [];
        this.tableData = [];
        this.errorMessage = '';
        this.isAccountLookupVisible = true;
        this.isJobLookupVisible = true;
        this.dynamicColumns = [];

        // Populate objectFieldData with all objects (unselected)
        this.objectOptions.forEach(option => {
            const obj = option.value;
            if (obj !== 'All') {
                this.objectFieldData.push({
                    objectName: obj,
                    fieldOptions: this.fieldMapping[obj] || [],
                    selectedFields: [],
                    isSelected: false,
                    isExpanded: false
                });
            }
        });

        // Reset record edit forms
        const forms = this.template.querySelectorAll('lightning-record-edit-form');
        forms.forEach(form => form.reset());

        this.showToast('Success', 'Filters cleared.', 'success');
    }

    // Generate hyperlink for a record
    generateHyperlink(objectName, recordId) {
        if (!recordId || !objectName) {
            return '';
        }

        const objectApiName = this.objectApiNames[objectName];
        if (!objectApiName) {
            console.warn(`No API name mapping found for object: ${objectName}`);
            return '';
        }

        return `/lightning/r/${objectApiName}/${recordId}/view`;
    }

    // Handle search action
    async handleSearch() {
        console.log('handleSearch - Inputs:', {
            accountId: this.accountId,
            jobId: this.jobId,
            contactName: this.contactName,
            selectedObjectFields: this.selectedObjectFields,
            fromDate: this.fromDate,
            endDate: this.endDate,
            region: this.region,
            passportNumber: this.passportNumber,
            email: this.email
        });

        // Validate object selection
        if (!this.selectedObjects.length) {
            this.showToast('Error', 'At least one object must be selected to generate the report.', 'error');
            return;
        }

        // Validate left-side inputs
        if (!this.accountId && !this.jobId && !this.contactName &&
            !this.fromDate && !this.endDate &&
            !this.region && !this.passportNumber && !this.email) {
            this.showToast('Error', 'At least one left-side input (From Date/End Date, Account, Job, Region, Contact Name, Passport Number, or Email) is required.', 'error');
            return;
        }

        // Validate dates
        if (this.fromDate && this.endDate) {
            const fromDateObj = new Date(this.fromDate);
            const endDateObj = new Date(this.endDate);
            if (isNaN(fromDateObj) || isNaN(endDateObj)) {
                this.showToast('Error', 'Invalid date format selected.', 'error');
                return;
            }
            if (fromDateObj > endDateObj) {
                this.showToast('Error', 'From Date cannot be later than End Date.', 'error');
                return;
            }
        } else if (this.fromDate || this.endDate) {
            this.showToast('Error', 'Both From Date and End Date must be provided together.', 'error');
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';
        this.tableData = [];

        try {
            // Ensure selectedObjectFields is not empty
            if (Object.keys(this.selectedObjectFields).length === 0) {
                this.showToast('Error', 'Please select at least one field from the chosen objects.', 'error');
                this.isLoading = false;
                return;
            }

            const result = await getCustomReportData({
                fromDate: this.fromDate || null,
                endDate: this.endDate || null,
                accountId: this.accountId || null,
                region: this.region || null,
                jobId: this.jobId || null,
                contactName: this.contactName || null,
                passportNumber: this.passportNumber || null,
                email: this.email || null,
                selectedObjectFields: this.selectedObjectFields
            });

            console.log('Retrieved Records:', result.length);
            let serialNumber = 0;
            const dataMap = new Map();

            result.forEach(wrapper => {
                const applicant = wrapper.jobApplicant;
                const key = `${applicant.Id}-${applicant.SCSCHAMPS__Job__c || 'null'}`;

                // Initialize row for Job Applicant
                if (!dataMap.has(key)) {
                    dataMap.set(key, {
                        serialNumber: ++serialNumber,
                        contactName: applicant.SCSCHAMPS__Contact_Talent__r?.Name || '',
                        contactNameLink: applicant.SCSCHAMPS__Contact_Talent__c ? `/lightning/r/Contact/${applicant.SCSCHAMPS__Contact_Talent__c}/view` : '',
                        email: applicant.SCSCHAMPS__Contact_Talent__r?.Email || '',
                        passport: applicant.SCSCHAMPS__Contact_Talent__r?.Passport_Number__c || '',
                        region: applicant.Region__c || '',
                        accountName: applicant.SCSCHAMPS__Account__r?.Name || '',
                        accountNameLink: applicant.SCSCHAMPS__Account__c ? `/lightning/r/Account/${applicant.SCSCHAMPS__Account__c}/view` : '',
                        jobName: applicant.SCSCHAMPS__Job__r?.Name || '',
                        jobNameLink: applicant.SCSCHAMPS__Job__c ? `/lightning/r/SCSCHAMPS__Job__c/${applicant.SCSCHAMPS__Job__c}/view` : '',
                        jobTitle: applicant.SCSCHAMPS__Job_Title__c || '',
                        fields: {},
                        fieldValues: [],
                        recordIds: {} // Store record IDs for Name fields
                    });
                }

                const row = dataMap.get(key);

                // Populate Job Applicant dynamic fields
                if (wrapper.dynamicFields) {
                    if (wrapper.dynamicFields['Job Applicant.Name'] && applicant.Id) {
                        row.recordIds['Job Applicant.Name'] = applicant.Id;
                    }
                    for (let [key, value] of Object.entries(wrapper.dynamicFields)) {
                        row.fields[key] = this.formatValue(value);
                    }
                }

                // Process Interview and nested related data
                if (wrapper.interviewChain) {
                    const uniqueInterviewFields = new Map();
                    const recordIdMap = new Map(); // Track record IDs for Name fields
                    
                    wrapper.interviewChain.forEach(interviewWrapper => {
                        // Interview dynamic fields
                        if (interviewWrapper.dynamicFields) {
                            if (interviewWrapper.dynamicFields['Interview.Name'] && interviewWrapper.interview?.Id) {
                                recordIdMap.set('Interview.Name', interviewWrapper.interview.Id);
                            }
                            for (let [key, value] of Object.entries(interviewWrapper.dynamicFields)) {
                                const formattedValue = this.formatValue(value);
                                if (!uniqueInterviewFields.has(key)) {
                                    uniqueInterviewFields.set(key, new Set());
                                }
                                uniqueInterviewFields.get(key).add(formattedValue);
                            }
                        }

                        // Process related objects in appointmentChain
                        if (interviewWrapper.appointmentChain) {
                            interviewWrapper.appointmentChain.forEach(apptWrapper => {
                                // Process all related object dynamic fields
                                const relatedObjects = [
                                    { fields: 'offerDynamicFields', record: 'offer', objectName: 'Offer' },
                                    { fields: 'documentDynamicFields', record: 'document', objectName: 'Candidate Document' },
                                    { fields: 'assessmentDynamicFields', record: 'assessment', objectName: 'Assessment' },
                                    { fields: 'visaDynamicFields', record: 'visa', objectName: 'Visa Case' },
                                    { fields: 'paymentDynamicFields', record: 'payment', objectName: 'Payment' },
                                    { fields: 'travelDynamicFields', record: 'travel', objectName: 'Travel' },
                                    { fields: 'feedbackDynamicFields', record: 'feedback', objectName: 'Feedback' },
                                    { fields: 'onboardedDynamicFields', record: 'onboarded', objectName: 'Onboarded' },
                                    { fields: 'invoiceDynamicFields', record: 'invoice', objectName: 'Invoice' }
                                ];

                                relatedObjects.forEach(obj => {
                                    if (apptWrapper[obj.fields]) {
                                        const nameKey = `${obj.objectName}.Name`;
                                        if (apptWrapper[obj.fields][nameKey] && apptWrapper[obj.record]?.Id) {
                                            recordIdMap.set(nameKey, apptWrapper[obj.record].Id);
                                        }
                                        for (let [key, value] of Object.entries(apptWrapper[obj.fields])) {
                                            const formattedValue = this.formatValue(value);
                                            if (!uniqueInterviewFields.has(key)) {
                                                uniqueInterviewFields.set(key, new Set());
                                            }
                                            uniqueInterviewFields.get(key).add(formattedValue);
                                        }
                                    }
                                });
                            });
                        }
                    });

                    // Aggregate unique values for Interview-related fields
                    for (let [key, values] of uniqueInterviewFields) {
                        row.fields[key] = Array.from(values).join(', ');
                    }

                    // Store record IDs for Name fields
                    for (let [key, recordId] of recordIdMap) {
                        row.recordIds[key] = recordId;
                    }
                }

                // Populate fieldValues for all selected objects with hyperlinks
                row.fieldValues = this.dynamicColumns.map(column => {
                    const fullKey = column.apiName;
                    const safeKey = column.safeKey;
                    const value = row.fields[fullKey] || '';
                    const recordId = column.isNameField ? row.recordIds[fullKey] : null;
                    
                    // Generate hyperlink for Name fields
                    let link = '';
                    if (column.isNameField && recordId) {
                        const objectName = column.apiName.split('.')[0];
                        link = this.generateHyperlink(objectName, recordId);
                    }
                    
                    return {
                        value: this.formatValue(value),
                        apiName: fullKey,
                        safeKey: safeKey,
                        link: link
                    };
                });
            });

            this.tableData = Array.from(dataMap.values());

            if (this.tableData.length === 0) {
                let errorMsg = 'No records found for the selected filters. Please verify:\n';
                if (this.jobId) errorMsg += `- Job ID (${this.jobId}) has linked Job Applicant records.\n`;
                if (this.accountId) errorMsg += `- Account ID (${this.accountId}) has linked Job Applicant records.\n`;
                if (this.fromDate && this.endDate) errorMsg += `- Records exist in the date range ${this.fromDate} to ${this.endDate}.\n`;
                if (this.region) errorMsg += `- Region "${this.region}" matches the picklist values.\n`;
                if (this.contactName) errorMsg += `- Contact Name "${this.contactName}" matches a Contact record.\n`;
                if (this.email) errorMsg += `- Email "${this.email}" matches a Contact record.\n`;
                if (this.passportNumber) errorMsg += `- Passport Number "${this.passportNumber}" matches a Contact record.\n`;
                errorMsg += `- User has read access to the selected objects and related fields.\n`;
                errorMsg += 'Try selecting "Job Applicant" with a valid Job or Account ID to broaden the results.';
                this.errorMessage = errorMsg;
                this.showToast('Info', 'No records found. Check the console or debug logs for details.', 'info');
            } else if (this.jobId && !this.accountId && result[0]?.jobApplicant?.SCSCHAMPS__Account__r?.Name) {
                this.accountId = result[0].jobApplicant.SCSCHAMPS__Account__c || '';
                this.showToast('Info', `Account filter auto-set to: ${result[0].jobApplicant.SCSCHAMPS__Account__r.Name} based on selected Job.`, 'info');
            }
        } catch (error) {
            this.errorMessage = 'Failed to load report data: ' + (error.body?.message || error.message);
            this.showToast('Error', this.errorMessage, 'error');
            console.error('Search Error:', JSON.stringify(error, null, 2));
            if (this.errorMessage.includes('Invalid Account ID')) {
                this.isAccountLookupVisible = false;
            }
            if (this.errorMessage.includes('Invalid Job ID') || this.errorMessage.includes('Selected Job not found')) {
                this.isJobLookupVisible = false;
            }
        } finally {
            this.isLoading = false;
        }
    }

    // Handle download action
    handleDownload() {
        if (!this.tableData.length) {
            this.showToast('Error', 'No data available to download.', 'error');
            return;
        }

        try {
            const params = new URLSearchParams({
                fromDate: this.fromDate || '',
                endDate: this.endDate || '',
                accountId: this.accountId || '',
                jobId: this.jobId || '',
                region: this.region || '',
                contactName: this.contactName || '',
                passportNumber: this.passportNumber || '',
                email: this.email || '',
                selectedObjectFields: JSON.stringify(this.selectedObjectFields)
            });
            const vfUrl = `/apex/GenericReportDownload?${params.toString()}`;
            console.log('Redirecting to Visualforce URL:', vfUrl);
            window.location.href = vfUrl;
            this.showToast('Success', 'Initiating report download...', 'success');
        } catch (error) {
            this.showToast('Error', 'Failed to initiate download: ' + error.message, 'error');
            console.error('Download Error:', JSON.stringify(error, null, 2));
        }
    }

    // Format values (e.g., dates)
    formatValue(value) {
        if (value && typeof value === 'string' && value.includes('T')) {
            const date = new Date(value);
            return isNaN(date) ? value : date.toLocaleDateString('en-IN', { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        }
        return value || '';
    }

    // Show toast notification
    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant
        });
        this.dispatchEvent(event);
    }
}