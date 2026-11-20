'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';
import { 
  Users, 
  GraduationCap, 
  UploadCloud, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  FileSpreadsheet, 
  Trash2, 
  ShieldCheck, 
  RefreshCw, 
  ArrowRight, 
  Check, 
  X, 
  AlertTriangle,
  FileCheck,
  Building2,
  Lock,
  FileText,
  Image as ImageIcon,
  Copy,
  UserPlus,
  Edit3,
  Save
} from 'lucide-react';

export default function HodBulkRegistrationPage() {
  const router = useRouter();

  // Active Mode: 'STUDENT' | 'FACULTY'
  const [activeTab, setActiveTab] = useState('STUDENT');

  // Authenticated HOD user state
  const [hodUser, setHodUser] = useState(null);

  // File & Parsing State
  const [fileName, setFileName] = useState('');
  const [rawRecords, setRawRecords] = useState([]);
  const [validatedData, setValidatedData] = useState(null);
  const [validating, setValidating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [alert, setAlert] = useState(null);

  // Results State
  const [importResults, setImportResults] = useState(null);
  const [copiedCredentials, setCopiedCredentials] = useState(false);

  // Manual Entry State
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualIdentifier, setManualIdentifier] = useState('');
  const [manualPassword, setManualPassword] = useState('');

  // Row Inline Edit State
  const [editingIndex, setEditingIndex] = useState(null);
  const [editName, setEditName] = useState('');
  const [editIdentifier, setEditIdentifier] = useState('');
  const [editPassword, setEditPassword] = useState('');

  // Check HOD Authorization on Mount
  useEffect(() => {
    const role = (localStorage.getItem('bvcec-user-role') || localStorage.getItem('nextgen-user-role') || '').toUpperCase();
    const id = localStorage.getItem('bvcec-user-id');
    const email = localStorage.getItem('bvcec-user-email');
    const name = localStorage.getItem('bvcec-user-name');

    if (role !== 'HOD' && role !== 'ADMIN') {
      router.replace('/login?role=hod');
      return;
    }

    setHodUser({
      id: id || '',
      email: email || 'hod.cse@bvcgroup.in',
      name: name || 'Dr. B S N Murthy',
      role: role || 'HOD'
    });
  }, [router]);

  // Reset state when switching tabs
  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setFileName('');
    setRawRecords([]);
    setValidatedData(null);
    setAlert(null);
    setImportResults(null);
    setShowManualAdd(false);
    setEditingIndex(null);
  };

  // Robust CSV Parser handling quotes, commas, and trims
  const parseCSVText = (text) => {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length <= 1) return [];

    // Parse header
    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      // Handle quotes with commas inside
      const values = [];
      let inQuotes = false;
      let currentValue = '';

      for (let c = 0; c < line.length; c++) {
        const char = line[c];
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(currentValue.trim().replace(/^["']|["']$/g, ''));
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim().replace(/^["']|["']$/g, ''));

      // Map to object
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = values[idx] || '';
      });
      rows.push(obj);
    }
    return rows;
  };

  // File Upload Handler (supporting both .xlsx / .xls and .csv)
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setAlert(null);
    setImportResults(null);

    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
    const isCsv = file.name.endsWith('.csv');

    if (!isExcel && !isCsv) {
      setAlert({
        type: 'error',
        message: 'Unsupported file format. Please upload an Excel spreadsheet (.xlsx, .xls) or CSV (.csv) file.'
      });
      return;
    }

    if (isExcel) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const buffer = event.target.result;
          const workbook = XLSX.read(buffer, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          if (!firstSheetName) {
            setAlert({ type: 'error', message: 'The uploaded Excel file contains no sheets.' });
            return;
          }
          const worksheet = workbook.Sheets[firstSheetName];
          const parsed = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

          if (!parsed || parsed.length === 0) {
            setAlert({
              type: 'error',
              message: 'The uploaded Excel file is empty or does not contain valid data rows.'
            });
            return;
          }

          setRawRecords(parsed);
          await validateBatch(parsed, activeTab);
        } catch (err) {
          setAlert({
            type: 'error',
            message: `Failed to parse Excel file: ${err.message}`
          });
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const text = event.target.result;
          const parsed = parseCSVText(text);

          if (!parsed || parsed.length === 0) {
            setAlert({
              type: 'error',
              message: 'The uploaded CSV file is empty or does not contain valid data rows.'
            });
            return;
          }

          setRawRecords(parsed);
          await validateBatch(parsed, activeTab);
        } catch (err) {
          setAlert({
            type: 'error',
            message: `Failed to parse CSV file: ${err.message}`
          });
        }
      };
      reader.readAsText(file);
    }
  };

  // Trigger Server-Side Batch Validation
  const validateBatch = async (recordsToValidate, type) => {
    setValidating(true);
    setAlert(null);

    try {
      const res = await fetch('/api/hod/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': hodUser?.id || '',
          'x-user-email': hodUser?.email || ''
        },
        body: JSON.stringify({
          action: 'VALIDATE',
          type,
          requesterId: hodUser?.id,
          requesterEmail: hodUser?.email,
          records: recordsToValidate
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setValidatedData(data);
        if (data.summary.hasErrors) {
          setAlert({
            type: 'warning',
            message: `Identified ${data.summary.invalidCount} rows with validation errors or duplicates. Please review row-level errors below.`
          });
        } else {
          setAlert({
            type: 'success',
            message: `All ${data.summary.validCount} records verified successfully! Ready for final import.`
          });
        }
      } else {
        setAlert({
          type: 'error',
          message: data.error || 'Server validation failed.'
        });
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: 'Network error communicating with bulk validation API.'
      });
    } finally {
      setValidating(false);
    }
  };

  // Remove a specific row from preview
  const handleRemoveRow = async (rowIdx) => {
    const updated = rawRecords.filter((_, idx) => idx !== rowIdx);
    setRawRecords(updated);
    if (updated.length > 0) {
      await validateBatch(updated, activeTab);
    } else {
      setValidatedData(null);
      setFileName('');
    }
  };

  // Remove all invalid rows so only valid rows remain
  const handleRemoveInvalidRows = async () => {
    if (!validatedData?.records) return;
    const validRaw = rawRecords.filter((_, idx) => validatedData.records[idx]?.isValid);
    setRawRecords(validRaw);
    if (validRaw.length > 0) {
      await validateBatch(validRaw, activeTab);
    } else {
      setValidatedData(null);
      setFileName('');
    }
  };

  // Handle Manual Add Record (Single entry or appending to current list)
  const handleAddManualRecord = async (e) => {
    e?.preventDefault();
    const isStudent = activeTab === 'STUDENT';
    const trimmedName = manualName.trim();
    const trimmedId = manualIdentifier.trim().toUpperCase();
    const trimmedPwd = manualPassword.trim() || (isStudent ? 'student123' : 'faculty123');

    if (!trimmedName || !trimmedId) {
      setAlert({
        type: 'error',
        message: `Please provide both ${isStudent ? 'Student Name and Register Number' : 'Faculty Name and Phone Number'}.`
      });
      return;
    }

    const newRecord = isStudent
      ? {
          'Student Name': trimmedName,
          'Register Number': trimmedId,
          'Password': trimmedPwd
        }
      : {
          'Faculty Name': trimmedName,
          'Phone Number': trimmedId,
          'Password': trimmedPwd
        };

    const updated = [...rawRecords, newRecord];
    setRawRecords(updated);
    setManualName('');
    setManualIdentifier('');
    setManualPassword('');
    setShowManualAdd(false);
    await validateBatch(updated, activeTab);
  };

  // Start Editing an Extracted Row
  const handleStartEdit = (idx) => {
    const isStudent = activeTab === 'STUDENT';
    const rec = rawRecords[idx] || {};
    const val = validatedData?.records?.[idx] || {};
    setEditingIndex(idx);
    setEditName(val.name || rec['Student Name'] || rec['Faculty Name'] || rec.studentName || rec.facultyName || rec.name || '');
    setEditIdentifier(val.identifier || rec['Register Number'] || rec['Phone Number'] || rec.registerNumber || rec.phoneNumber || rec.rollNumber || rec.phone || '');
    setEditPassword(val.password || rec['Password'] || rec.password || (isStudent ? 'student123' : 'faculty123'));
  };

  // Save Changes to an Extracted Row
  const handleSaveEdit = async (idx) => {
    const isStudent = activeTab === 'STUDENT';
    const updated = [...rawRecords];
    const original = updated[idx] || {};

    const updatedRec = {
      ...original,
      [isStudent ? 'Student Name' : 'Faculty Name']: editName.trim(),
      [isStudent ? 'Register Number' : 'Phone Number']: editIdentifier.trim().toUpperCase(),
      'Password': editPassword.trim() || (isStudent ? 'student123' : 'faculty123')
    };

    updated[idx] = updatedRec;
    setRawRecords(updated);
    setEditingIndex(null);
    await validateBatch(updated, activeTab);
  };

  // Cancel Editing
  const handleCancelEdit = () => {
    setEditingIndex(null);
  };

  // Pure JS PDF Blob Generator (Lightweight, robust, standards-compliant)
  const generatePdfBlob = (title, columns, sampleRows) => {
    let content = 'BT /F1 16 Tf 50 740 Td (' + title + ') Tj ET\n';
    content += 'BT /F1 10 Tf 50 715 Td (Bonam Venkatachalam Engineering College - Autonomous) Tj ET\n';
    content += 'BT /F1 9 Tf 50 695 Td (Notice: Format your spreadsheet with these exact 4 columns) Tj ET\n';
    let y = 655;
    content += 'BT /F1 11 Tf 50 ' + y + ' Td (' + columns.join('      |      ') + ') Tj ET\n';
    y -= 10;
    content += '50 ' + y + ' m 550 ' + y + ' l S\n';
    y -= 20;
    sampleRows.forEach((r) => {
      content += 'BT /F1 10 Tf 50 ' + y + ' Td (' + r.join('      |      ') + ') Tj ET\n';
      y -= 22;
    });

    const stream = content;
    const objects = [];
    objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj');
    objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj');
    objects.push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj');
    objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj');
    objects.push('5 0 obj\n<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream\nendobj');

    let pdf = '%PDF-1.4\n';
    const xref = [0];
    let offset = pdf.length;
    objects.forEach(obj => {
      xref.push(offset);
      pdf += obj + '\n';
      offset = pdf.length;
    });
    const xrefOffset = offset;
    pdf += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(xref[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF';
    return new Blob([pdf], { type: 'application/pdf' });
  };

  // Download Sample PDF Template (4 Columns)
  const handleDownloadPdfTemplate = () => {
    const isStudent = activeTab === 'STUDENT';
    const title = isStudent ? 'BVC SYNTAX HUB - STUDENT BULK IMPORT TEMPLATE' : 'BVC SYNTAX HUB - FACULTY BULK IMPORT TEMPLATE';
    const cols = isStudent 
      ? ['Serial Number', 'Student Name', 'Register Number', 'Password']
      : ['Serial Number', 'Faculty Name', 'Phone Number', 'Password'];
    const sample = isStudent
      ? [
          ['1', 'B. Pavan Kumar', '25221A0560', 'student123'],
          ['2', 'K. Divya Sree', '25221A0561', 'student123'],
          ['3', 'M. Sai Teja', '25221A0562', 'student123']
        ]
      : [
          ['1', 'Dr. P. V. Lakshmi', '9848011221', 'faculty123'],
          ['2', 'Prof. M. Venkatesh', '9848011222', 'faculty123'],
          ['3', 'Prof. K. Satyanarayana', '9848011223', 'faculty123']
        ];

    const blob = generatePdfBlob(title, cols, sample);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bvcec_${activeTab.toLowerCase()}_template.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Download Sample Image Template (.png) (4 Columns)
  const handleDownloadImageTemplate = () => {
    const isStudent = activeTab === 'STUDENT';
    const canvas = document.createElement('canvas');
    canvas.width = 1100;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    // Canvas Background
    ctx.fillStyle = '#0F0F17';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, '#7C3AED');
    gradient.addColorStop(1, '#4F46E5');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, 85);

    // Title text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('BONAM VENKATACHALAM ENGINEERING COLLEGE (AUTONOMOUS)', 35, 38);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#DDD6FE';
    ctx.fillText(`BVC SYNTAX HUB — ${isStudent ? 'STUDENT' : 'FACULTY'} BULK IMPORT TEMPLATE`, 35, 66);

    // Guidance Note
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '13px monospace';
    ctx.fillText('Required 4 columns only. Create an Excel (.xlsx) or CSV file with these exact column headers:', 35, 125);

    // Table coordinates
    const tableX = 35;
    const tableY = 150;
    const tableW = 1030;
    const rowH = 46;
    const colW = [130, 360, 270, 270];

    // Table header background
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(tableX, tableY, tableW, rowH);

    // Header labels
    ctx.fillStyle = '#A78BFA';
    ctx.font = 'bold 14px monospace';
    const headers = isStudent 
      ? ['Serial Number', 'Student Name', 'Register Number', 'Password']
      : ['Serial Number', 'Faculty Name', 'Phone Number', 'Password'];

    let curX = tableX;
    headers.forEach((h, i) => {
      ctx.fillText(h, curX + 15, tableY + 28);
      curX += colW[i];
    });

    // Sample data rows
    const sampleRows = isStudent
      ? [
          ['1', 'B. Pavan Kumar', '25221A0560', 'student123'],
          ['2', 'K. Divya Sree', '25221A0561', 'student123'],
          ['3', 'M. Sai Teja', '25221A0562', 'student123'],
          ['4', 'Ch. Naveen', '25221A0563', 'student123']
        ]
      : [
          ['1', 'Dr. P. V. Lakshmi', '9848011221', 'faculty123'],
          ['2', 'Prof. M. Venkatesh', '9848011222', 'faculty123'],
          ['3', 'Prof. K. Satyanarayana', '9848011223', 'faculty123'],
          ['4', 'Dr. R. Rajesh', '9848011224', 'faculty123']
        ];

    sampleRows.forEach((row, rIdx) => {
      const rY = tableY + (rIdx + 1) * rowH;
      ctx.fillStyle = rIdx % 2 === 0 ? '#181826' : '#12121E';
      ctx.fillRect(tableX, rY, tableW, rowH);

      ctx.strokeStyle = '#27273A';
      ctx.strokeRect(tableX, rY, tableW, rowH);

      let colX = tableX;
      row.forEach((cell, cIdx) => {
        ctx.fillStyle = cIdx === 2 ? '#C4B5FD' : (cIdx === 3 ? '#34D399' : '#F3F4F6');
        ctx.font = cIdx === 2 || cIdx === 3 ? 'bold 13px monospace' : '13px sans-serif';
        ctx.fillText(cell, colX + 15, rY + 28);
        colX += colW[cIdx];
      });
    });

    // Footer note
    ctx.fillStyle = '#6B7280';
    ctx.font = '12px sans-serif';
    ctx.fillText('• Student Login: Enter Register Number and Password. Student Name will be used for welcome greeting.', 35, tableY + 5.8 * rowH);
    ctx.fillText('• Faculty Login: Enter Phone Number and Password. Faculty Name will be used for welcome greeting.', 35, tableY + 6.3 * rowH);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bvcec_${activeTab.toLowerCase()}_template.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  // Download Sample CSV Templates (4 Columns: Serial Number, Name, Identifier, Password)
  const handleDownloadCsvTemplate = () => {
    let csvContent = '';
    let filename = '';

    if (activeTab === 'STUDENT') {
      csvContent = "data:text/csv;charset=utf-8," + 
        "Serial Number,Student Name,Register Number,Password\n" +
        "1,B. Pavan Kumar,25221A0560,student123\n" +
        "2,K. Divya Sree,25221A0561,student123\n" +
        "3,M. Sai Teja,25221A0562,student123\n";
      filename = 'bvcec_student_bulk_template.csv';
    } else {
      csvContent = "data:text/csv;charset=utf-8," + 
        "Serial Number,Faculty Name,Phone Number,Password\n" +
        "1,Dr. P. V. Lakshmi,9848011221,faculty123\n" +
        "2,Prof. M. Venkatesh,9848011222,faculty123\n" +
        "3,Prof. K. Satyanarayana,9848011223,faculty123\n";
      filename = 'bvcec_faculty_bulk_template.csv';
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Download Sample Excel (.xlsx) Templates (4 Columns)
  const handleDownloadExcelTemplate = () => {
    let data = [];
    let filename = '';

    if (activeTab === 'STUDENT') {
      data = [
        {
          'Serial Number': 1,
          'Student Name': 'B. Pavan Kumar',
          'Register Number': '25221A0560',
          'Password': 'student123'
        },
        {
          'Serial Number': 2,
          'Student Name': 'K. Divya Sree',
          'Register Number': '25221A0561',
          'Password': 'student123'
        },
        {
          'Serial Number': 3,
          'Student Name': 'M. Sai Teja',
          'Register Number': '25221A0562',
          'Password': 'student123'
        }
      ];
      filename = 'bvcec_student_bulk_template.xlsx';
    } else {
      data = [
        {
          'Serial Number': 1,
          'Faculty Name': 'Dr. P. V. Lakshmi',
          'Phone Number': '9848011221',
          'Password': 'faculty123'
        },
        {
          'Serial Number': 2,
          'Faculty Name': 'Prof. M. Venkatesh',
          'Phone Number': '9848011222',
          'Password': 'faculty123'
        },
        {
          'Serial Number': 3,
          'Faculty Name': 'Prof. K. Satyanarayana',
          'Phone Number': '9848011223',
          'Password': 'faculty123'
        }
      ];
      filename = 'bvcec_faculty_bulk_template.xlsx';
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, activeTab === 'STUDENT' ? 'Students' : 'Faculty');
    XLSX.writeFile(wb, filename);
  };

  // Export Registered Credentials Sheet as Excel (.xlsx) for HOD reference
  const handleDownloadCredentialsExcel = () => {
    if (!importResults?.createdAccounts?.length) return;
    const isStudent = activeTab === 'STUDENT';
    const data = importResults.createdAccounts.map((acc, idx) => ({
      'Serial Number': idx + 1,
      [isStudent ? 'Student Name' : 'Faculty Name']: acc.name,
      [isStudent ? 'Register Number' : 'Phone Number']: acc.identifier,
      'Initial Password': acc.password,
      'Account Role': acc.role,
      'College Email': acc.email
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Credentials');
    XLSX.writeFile(wb, `bvcec_${activeTab.toLowerCase()}_credentials.xlsx`);
  };

  // Copy All Credentials to Clipboard
  const handleCopyCredentials = () => {
    if (!importResults?.createdAccounts?.length) return;
    const isStudent = activeTab === 'STUDENT';
    const lines = [
      `BVC SYNTAX HUB — ${isStudent ? 'STUDENT' : 'FACULTY'} CREDENTIALS LIST`,
      '=========================================================================',
      isStudent ? 'S.No | Student Name | Register Number | Password' : 'S.No | Faculty Name | Phone Number | Password',
      '-------------------------------------------------------------------------'
    ];

    importResults.createdAccounts.forEach((acc, idx) => {
      lines.push(`${idx + 1}. ${acc.name} | ${acc.identifier} | ${acc.password}`);
    });

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedCredentials(true);
    setTimeout(() => setCopiedCredentials(false), 3000);
  };

  // Export Error Report as CSV
  const handleExportErrorReport = () => {
    if (!validatedData?.records) return;
    const invalidRows = validatedData.records.filter(r => !r.isValid);
    if (invalidRows.length === 0) return;

    const headers = activeTab === 'STUDENT'
      ? ['Row', 'Student Name', 'Register Number', 'College Email', 'Phone', 'Validation Errors']
      : ['Row', 'Faculty Name', 'Employee ID', 'College Email', 'Phone', 'Validation Errors'];

    const csvRows = [headers.join(',')];

    invalidRows.forEach(r => {
      const escapedErrors = `"${r.errors.join('; ').replace(/"/g, '""')}"`;
      const escapedName = `"${(r.name || '').replace(/"/g, '""')}"`;
      csvRows.push([
        r.rowIndex,
        escapedName,
        r.identifier || '',
        r.email || '',
        r.phone || '',
        escapedErrors
      ].join(','));
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bvcec_${activeTab.toLowerCase()}_import_errors.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Error Report as Excel (.xlsx)
  const handleExportErrorReportExcel = () => {
    if (!validatedData?.records) return;
    const invalidRows = validatedData.records.filter(r => !r.isValid);
    if (invalidRows.length === 0) return;

    const data = invalidRows.map(r => ({
      'Row Index': r.rowIndex,
      'Name': r.name || '',
      'Identifier': r.identifier || '',
      'College Email': r.email || '',
      'Phone': r.phone || '',
      'Validation Errors': r.errors.join('; ')
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Import Errors');
    XLSX.writeFile(wb, `bvcec_${activeTab.toLowerCase()}_import_errors.xlsx`);
  };

  // Execute Final Import
  const handleExecuteImport = async () => {
    if (!rawRecords.length || !validatedData?.summary?.validCount) return;

    setImporting(true);
    setAlert(null);

    try {
      const res = await fetch('/api/hod/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': hodUser?.id || '',
          'x-user-email': hodUser?.email || ''
        },
        body: JSON.stringify({
          action: 'IMPORT',
          type: activeTab,
          requesterId: hodUser?.id,
          requesterEmail: hodUser?.email,
          records: rawRecords
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setImportResults(data);
        setValidatedData(null);
        setRawRecords([]);
        setFileName('');
        setAlert({
          type: 'success',
          message: data.message
        });
      } else {
        setAlert({
          type: 'error',
          message: data.error || 'Failed to complete bulk account import.'
        });
        if (data.failedRecords) {
          setImportResults({
            importedCount: data.summary?.validCount || 0,
            failedCount: data.failedRecords.length,
            failedRecords: data.failedRecords
          });
        }
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: 'Network error executing bulk account import.'
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Control Overview */}
      <div className="bg-[#101018] border border-zinc-800 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase">
                HOD Control Facility
              </span>
              <span className="text-xs text-zinc-500">•</span>
              <span className="text-xs text-zinc-400 font-semibold">Autonomous Registration System</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <Building2 className="w-6 h-6 text-violet-400" />
              Institutional Bulk Account Management
            </h2>
            <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
              Upload official Excel (.xlsx) or CSV spreadsheets to batch-provision student and faculty accounts. Every record is verified against college policies, duplicate-checked against database records, and securely hashed with bcrypt (12 rounds) with mandatory first-login password update.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-stretch md:self-auto">
            <button
              onClick={handleDownloadExcelTemplate}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-emerald-700/60 hover:border-emerald-500 text-xs font-semibold text-emerald-300 hover:text-white transition-all shadow-sm cursor-pointer"
              title="Download 4-column Excel spreadsheet template"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Excel (.xlsx)</span>
            </button>
            <button
              onClick={handleDownloadPdfTemplate}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-rose-700/60 hover:border-rose-500 text-xs font-semibold text-rose-300 hover:text-white transition-all shadow-sm cursor-pointer"
              title="Download 4-column PDF format template"
            >
              <FileText className="w-4 h-4 text-rose-400" />
              <span>PDF (.pdf)</span>
            </button>
            <button
              onClick={handleDownloadImageTemplate}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-indigo-700/60 hover:border-indigo-500 text-xs font-semibold text-indigo-300 hover:text-white transition-all shadow-sm cursor-pointer"
              title="Download 4-column PNG Image template preview"
            >
              <ImageIcon className="w-4 h-4 text-indigo-400" />
              <span>Image (.png)</span>
            </button>
            <button
              onClick={handleDownloadCsvTemplate}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-violet-500 text-xs font-semibold text-zinc-300 hover:text-white transition-all shadow-sm cursor-pointer"
              title="Download 4-column CSV template"
            >
              <Download className="w-4 h-4 text-violet-400" />
              <span>CSV (.csv)</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher: Student vs Faculty */}
        <div className="flex items-center gap-2 mt-6 pt-5 border-t border-zinc-800/80">
          <button
            onClick={() => handleTabSwitch('STUDENT')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'STUDENT'
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Student Accounts Bulk Import</span>
          </button>

          <button
            onClick={() => handleTabSwitch('FACULTY')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'FACULTY'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Faculty Accounts Bulk Import</span>
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      {alert && (
        <div className={`p-4 rounded-xl border text-xs flex items-start gap-3 shadow-md animate-in fade-in duration-200 ${
          alert.type === 'error' ? 'bg-red-950/30 border-red-800/50 text-red-300' :
          alert.type === 'warning' ? 'bg-amber-950/30 border-amber-800/50 text-amber-300' :
          'bg-emerald-950/30 border-emerald-800/50 text-emerald-300'
        }`}>
          {alert.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />}
          {alert.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
          {alert.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
          <span className="leading-relaxed font-medium">{alert.message}</span>
        </div>
      )}

      {/* Upload Dropzone Section */}
      <div className="bg-[#101018] border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-violet-400" />
            <span>Step 1: Upload {activeTab === 'STUDENT' ? 'Student' : 'Faculty'} Spreadsheet (.XLSX / .CSV)</span>
          </h3>
          <span className="text-[11px] text-zinc-500 font-mono">
            Supported: Excel (.xlsx, .xls) & UTF-8 CSV
          </span>
        </div>

        <label className="border-2 border-dashed border-zinc-700/80 hover:border-violet-500/80 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all bg-zinc-950/40 hover:bg-zinc-900/40 text-center">
          <input
            type="file"
            accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-3">
            <UploadCloud className="w-7 h-7" />
          </div>
          <span className="text-sm font-bold text-zinc-200">
            {fileName ? `File Selected: ${fileName}` : `Click to Browse or Drag & Drop ${activeTab} Excel (.xlsx) or CSV File`}
          </span>
          <p className="text-xs text-zinc-500 mt-1">
            Accepts official college Excel spreadsheets (.xlsx) or CSV files formatted with standard column headers.
          </p>
          <div className="mt-3 flex items-center gap-3 text-[11px] text-zinc-400 font-mono">
            <span>• Register No / Employee ID</span>
            <span>• Verified @bvcgroup.in Email</span>
            <span>• 10-Digit Phone</span>
          </div>
        </label>

        {/* Manual Add Toggle & Form in Step 1 */}
        <div className="mt-5 pt-4 border-t border-zinc-800/80">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-violet-400" />
                <span>Prefer adding records manually without an Excel file?</span>
              </span>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Add single {activeTab === 'STUDENT' ? 'student' : 'faculty'} accounts directly or append to your uploaded list.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowManualAdd(!showManualAdd)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600/20 border border-violet-500/40 hover:bg-violet-600/30 text-xs font-bold text-violet-300 hover:text-white transition-all cursor-pointer shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{showManualAdd ? 'Close Manual Form' : `+ Add ${activeTab === 'STUDENT' ? 'Student' : 'Faculty'} Manually`}</span>
            </button>
          </div>

          {showManualAdd && (
            <form onSubmit={handleAddManualRecord} className="mt-4 p-4 rounded-xl bg-zinc-950/70 border border-violet-500/40 space-y-3 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                    {activeTab === 'STUDENT' ? 'Student Full Name' : 'Faculty Full Name'} <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder={activeTab === 'STUDENT' ? 'e.g. K. Sai Teja' : 'e.g. Dr. P. V. Lakshmi'}
                    required
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                    {activeTab === 'STUDENT' ? 'Register Number' : 'Phone Number'} <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={manualIdentifier}
                    onChange={(e) => setManualIdentifier(e.target.value)}
                    placeholder={activeTab === 'STUDENT' ? 'e.g. 25221A0588' : 'e.g. 9848011221'}
                    required
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                    Initial Password
                  </label>
                  <input
                    type="text"
                    value={manualPassword}
                    onChange={(e) => setManualPassword(e.target.value)}
                    placeholder={activeTab === 'STUDENT' ? 'Default: student123' : 'Default: faculty123'}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowManualAdd(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md shadow-violet-600/30 flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Add to List & Validate</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Pre-Import Validation & Preview Section */}
      {validatedData && (
        <div className="bg-[#101018] border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-5 animate-in fade-in duration-300">
          
          {/* Summary Metric Cards */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <span>Step 2: Pre-Import Batch Verification Results</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Review, edit extracted values, or add additional accounts before committing.
              </p>
            </div>

            {/* Statistics Badges & Add Row Button */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowManualAdd(!showManualAdd)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-violet-600/20 border border-violet-500/40 hover:bg-violet-600/30 text-xs font-semibold text-violet-300 transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Add Row</span>
              </button>
              <span className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-mono">
                Total: <strong className="text-white">{validatedData.summary.total}</strong>
              </span>
              <span className="px-3 py-1 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-xs text-emerald-300 font-mono">
                Valid: <strong className="text-emerald-400">{validatedData.summary.validCount}</strong>
              </span>
              {validatedData.summary.invalidCount > 0 && (
                <span className="px-3 py-1 rounded-lg bg-red-950/40 border border-red-800/60 text-xs text-red-300 font-mono">
                  Errors: <strong className="text-red-400">{validatedData.summary.invalidCount}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Inline Manual Add Form inside Step 2 */}
          {showManualAdd && (
            <form onSubmit={handleAddManualRecord} className="p-4 rounded-xl bg-zinc-950/70 border border-violet-500/40 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-violet-400" />
                  <span>Add New {activeTab === 'STUDENT' ? 'Student' : 'Faculty'} to Current Batch</span>
                </span>
                <span className="text-[11px] text-zinc-400">Appends directly to table below</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                    {activeTab === 'STUDENT' ? 'Student Full Name' : 'Faculty Full Name'} <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder={activeTab === 'STUDENT' ? 'e.g. K. Sai Teja' : 'e.g. Dr. P. V. Lakshmi'}
                    required
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                    {activeTab === 'STUDENT' ? 'Register Number' : 'Phone Number'} <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={manualIdentifier}
                    onChange={(e) => setManualIdentifier(e.target.value)}
                    placeholder={activeTab === 'STUDENT' ? 'e.g. 25221A0588' : 'e.g. 9848011221'}
                    required
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                    Initial Password
                  </label>
                  <input
                    type="text"
                    value={manualPassword}
                    onChange={(e) => setManualPassword(e.target.value)}
                    placeholder={activeTab === 'STUDENT' ? 'Default: student123' : 'Default: faculty123'}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowManualAdd(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md shadow-violet-600/30 flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Add to Table & Validate</span>
                </button>
              </div>
            </form>
          )}

          {/* Interactive Preview Table */}
          <div className="border border-zinc-800/90 rounded-xl overflow-hidden bg-zinc-950/50">
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0D0D14] text-zinc-400 uppercase text-[10px] tracking-wider font-mono border-b border-zinc-800 sticky top-0 z-10">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">{activeTab === 'STUDENT' ? 'Register Number' : 'Phone Number'}</th>
                    <th className="py-2.5 px-3">{activeTab === 'STUDENT' ? 'Assigned Section' : 'Department'}</th>
                    <th className="py-2.5 px-3">Initial Password</th>
                    <th className="py-2.5 px-3">Validation Details</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {validatedData.records.map((r, idx) => {
                    const isEditing = editingIndex === idx;
                    return (
                      <tr 
                        key={idx} 
                        className={`transition-colors ${isEditing ? 'bg-violet-950/30 ring-1 ring-violet-500/50' : (r.isValid ? 'hover:bg-zinc-900/40' : 'bg-red-950/15 hover:bg-red-950/25')}`}
                      >
                        <td className="py-2.5 px-3 font-mono text-zinc-500">{r.rowIndex}</td>
                        <td className="py-2.5 px-3">
                          {isEditing ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                              Editing
                            </span>
                          ) : r.isValid ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              <Check className="w-3 h-3" />
                              Ready
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/30">
                              <X className="w-3 h-3" />
                              Error
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              placeholder="Full Name"
                              className="bg-zinc-900 border border-violet-500 rounded-lg px-2.5 py-1 text-xs text-white w-full focus:outline-none"
                              autoFocus
                            />
                          ) : (
                            <span className="font-semibold text-zinc-200">{r.name || '—'}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editIdentifier}
                              onChange={(e) => setEditIdentifier(e.target.value)}
                              placeholder={activeTab === 'STUDENT' ? 'Register No' : 'Phone No'}
                              className="bg-zinc-900 border border-violet-500 rounded-lg px-2.5 py-1 text-xs text-violet-300 font-mono font-bold w-full focus:outline-none"
                            />
                          ) : (
                            <span className="font-mono text-violet-300 font-bold">{r.identifier || '—'}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20">
                            {r.displayedSection || (activeTab === 'STUDENT' ? 'I-CSE-A' : 'CSE')}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editPassword}
                              onChange={(e) => setEditPassword(e.target.value)}
                              placeholder="Password"
                              className="bg-zinc-900 border border-violet-500 rounded-lg px-2.5 py-1 text-xs text-emerald-400 font-mono font-bold w-full focus:outline-none"
                            />
                          ) : (
                            <span className="font-mono text-emerald-400 font-bold bg-emerald-950/10 px-2 py-0.5 rounded">
                              {r.password || '••••••••'}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 max-w-sm">
                          {isEditing ? (
                            <span className="text-[11px] text-amber-300">Click Save to apply changes & re-validate</span>
                          ) : r.isValid ? (
                            <span className="text-[11px] text-zinc-500">Verified & safe for import</span>
                          ) : (
                            <div className="space-y-0.5">
                              {r.errors.map((err, eIdx) => (
                                <p key={eIdx} className="text-[11px] text-rose-400 flex items-start gap-1">
                                  <span className="text-rose-500">•</span> {err}
                                </p>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleSaveEdit(idx)}
                                  className="p-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-600 transition-colors cursor-pointer"
                                  title="Save changes"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={handleCancelEdit}
                                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                                  title="Cancel edit"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(idx)}
                                  className="p-1.5 rounded-lg text-zinc-400 hover:text-violet-300 hover:bg-zinc-900 transition-colors cursor-pointer"
                                  title="Edit extracted data"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRow(idx)}
                                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-900 transition-colors cursor-pointer"
                                  title="Remove row"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-zinc-800">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {validatedData.summary.invalidCount > 0 && (
                <>
                  <button
                    onClick={handleRemoveInvalidRows}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-xs font-semibold text-amber-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Invalid Rows ({validatedData.summary.invalidCount})</span>
                  </button>

                  <button
                    onClick={handleExportErrorReport}
                    className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-xs font-semibold text-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-rose-400" />
                    <span>Errors (CSV)</span>
                  </button>

                  <button
                    onClick={handleExportErrorReportExcel}
                    className="px-3 py-2 rounded-xl bg-zinc-900 border border-emerald-700/60 hover:bg-zinc-800 text-xs font-semibold text-emerald-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Errors (Excel)</span>
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => {
                  setValidatedData(null);
                  setRawRecords([]);
                  setFileName('');
                  setAlert(null);
                }}
                className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Clear All
              </button>

              <button
                type="button"
                disabled={importing || validating || validatedData.summary.validCount === 0}
                onClick={handleExecuteImport}
                className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-all shadow-lg shadow-violet-600/30 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
              >
                {importing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Importing Accounts...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Proceed & Import {validatedData.summary.validCount} {activeTab} Accounts</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Import Results Card & Credentials Display */}
      {importResults && (
        <div className="bg-[#101018] border border-emerald-500/40 rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Bulk Registration Complete!</h3>
                <p className="text-xs text-zinc-400">
                  Successfully provisioned <strong>{importResults.importedCount}</strong> new {activeTab.toLowerCase()} accounts with immediate login access.
                </p>
              </div>
            </div>

            {importResults.createdAccounts?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCredentialsExcel}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/30 cursor-pointer"
                  title="Export student/faculty credentials to Excel"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Download Credentials (.xlsx)</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyCredentials}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-200 text-xs font-bold transition-all cursor-pointer"
                  title="Copy credentials list to clipboard"
                >
                  <Copy className="w-4 h-4 text-emerald-400" />
                  <span>{copiedCredentials ? 'Copied to Clipboard!' : 'Copy Credentials'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Official Credentials Reference Table for HOD */}
          {importResults.createdAccounts?.length > 0 && (
            <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950/70">
              <div className="p-3 bg-zinc-900/60 border-b border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-300 font-mono">
                  Official Credentials for Distribution:
                </span>
                <span className="text-[11px] text-zinc-400">
                  {activeTab === 'STUDENT' ? 'Student Login: Register Number + Password' : 'Faculty Login: Phone Number + Password'}
                </span>
              </div>
              <div className="overflow-x-auto max-h-64">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0D0D14] text-zinc-400 uppercase text-[10px] tracking-wider font-mono border-b border-zinc-800">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Name</th>
                      <th className="py-2.5 px-3">{activeTab === 'STUDENT' ? 'Register Number' : 'Phone Number'}</th>
                      <th className="py-2.5 px-3">Initial Password</th>
                      <th className="py-2.5 px-3">College Email</th>
                      <th className="py-2.5 px-3">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900 font-mono">
                    {importResults.createdAccounts.map((acc, aIdx) => (
                      <tr key={aIdx} className="hover:bg-zinc-900/40">
                        <td className="py-2.5 px-3 text-zinc-500">{aIdx + 1}</td>
                        <td className="py-2.5 px-3 font-sans font-semibold text-white">{acc.name}</td>
                        <td className="py-2.5 px-3 text-violet-300 font-bold">{acc.identifier}</td>
                        <td className="py-2.5 px-3 text-emerald-400 font-bold bg-emerald-950/20 px-2 rounded">
                          {acc.password}
                        </td>
                        <td className="py-2.5 px-3 text-zinc-400">{acc.email}</td>
                        <td className="py-2.5 px-3 text-zinc-300">{acc.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {importResults.failedCount > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-300 flex items-center justify-between">
              <span>{importResults.failedCount} records were skipped due to duplication or validation errors.</span>
              <button
                onClick={handleExportErrorReport}
                className="underline font-semibold hover:text-white cursor-pointer ml-3 shrink-0"
              >
                Download Failed Rows Report
              </button>
            </div>
          )}

          <div className="flex items-center gap-3 pt-3 border-t border-zinc-800">
            <button
              onClick={() => {
                setImportResults(null);
                setAlert(null);
              }}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              Upload Another Batch
            </button>

            <button
              onClick={() => router.push(activeTab === 'STUDENT' ? '/hod/sections' : '/hod/faculty')}
              className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>View in {activeTab === 'STUDENT' ? 'Sections' : 'Faculty'} Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
