import React, { useState, useRef, useEffect } from 'react';
import {
    X, Sparkles, CheckSquare, Square, PlusCircle, MinusCircle,
    Download, Upload, AlertCircle, CheckCircle2
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
    WORKSHOP_POSITIVE_L2_TO_COL,
    resolveServiceNegCol
} from './shared/workshopDrivers';
import {
    L2_GROUPS,
    POSITIVE_DRIVERS,
    SERVICE_POSITIVE_GROUPS,
    SERVICE_NEGATIVE_GROUPS
} from './weightageHelpers';
import type { WeightagePayload } from './weightageHelpers';

export interface ExistingCounts {
    l2: Record<string, number>;
    positive: Record<string, number>;
    servicePositive: Record<string, number>;
    serviceNegative: Record<string, number>;
}

interface Props {
    onClose: () => void;
    onApply: (payload: WeightagePayload) => void;
    totalRows: number;
    existingCounts: ExistingCounts;
    availableBrands: string[];
    initialBrand?: string;
    onBrandChange?: (brand: string) => void;
}

export const WeightageModal: React.FC<Props> = ({
    onClose,
    onApply,
    totalRows = 0,
    existingCounts,
    availableBrands = [],
    initialBrand = 'all',
    onBrandChange
}) => {
    const [mode, setMode] = useState<'add' | 'decrease'>('add');
    const [category, setCategory] = useState<'none' | 'service' | 'product'>('none');
    const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand || 'all');
    const [l2Counts, setL2Counts] = useState<Record<string, number>>({});
    const [positiveCounts, setPositiveCounts] = useState<Record<string, number>>({});
    const [servicePositiveCounts, setServicePositiveCounts] = useState<Record<string, number>>({});
    const [serviceNegativeCounts, setServiceNegativeCounts] = useState<Record<string, number>>({});
    const [autoFillRemaining, setAutoFillRemaining] = useState(false);

    const perBrandMapRef = useRef<Record<string, { left: Record<string, number>; right: Record<string, number> }>>({});
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);
    const [importWarningMsg, setImportWarningMsg] = useState<string | null>(null);
    const [importError, setImportError] = useState<string | null>(null);

    useEffect(() => {
        if (initialBrand) {
            setSelectedBrand(initialBrand);
        }
    }, [initialBrand]);

    const handleBrandSelect = (newBrand: string) => {
        setSelectedBrand(newBrand);
        if (onBrandChange) onBrandChange(newBrand);

        const map = perBrandMapRef.current;
        if (map && Object.keys(map).length > 0) {
            let leftToSet: Record<string, number> = {};
            let rightToSet: Record<string, number> = {};
            if (newBrand === 'all') {
                Object.values(map).forEach(bObj => {
                    Object.entries(bObj.left).forEach(([k, v]) => {
                        leftToSet[k] = (leftToSet[k] || 0) + v;
                    });
                    Object.entries(bObj.right).forEach(([k, v]) => {
                        rightToSet[k] = (rightToSet[k] || 0) + v;
                    });
                });
            } else if (map[newBrand]) {
                leftToSet = { ...map[newBrand].left };
                rightToSet = { ...map[newBrand].right };
            }
            if (category === 'product') {
                setPositiveCounts(leftToSet);
                setL2Counts(rightToSet);
            } else if (category === 'service') {
                setServicePositiveCounts(leftToSet);
                setServiceNegativeCounts(rightToSet);
            }
        }
    };

    // ── TEMPLATE DOWNLOADS ──────────────────────────────────────────────
    const downloadProductTemplate = () => {
        const brands = availableBrands.length > 0 ? availableBrands : ['Brand A', 'Brand B'];
        const row1 = ['', '', ...brands, '', ...brands];
        const row2 = [
            'Brand & Model',
            'Passive (Positive Driver)',
            ...brands.map(() => 'Count'),
            'Issues (L2 Complaint Group)',
            ...brands.map(() => 'Count')
        ];

        const maxItems = Math.max(POSITIVE_DRIVERS.length, L2_GROUPS.length);
        const dataRows: any[][] = [];
        for (let i = 0; i < maxItems; i++) {
            const leftItem = POSITIVE_DRIVERS[i] || '';
            const rightItem = L2_GROUPS[i] || '';
            const leftCounts = brands.map(() => (leftItem ? 0 : ''));
            const rightCounts = brands.map(() => (rightItem ? 0 : ''));
            dataRows.push(['', leftItem, ...leftCounts, rightItem, ...rightCounts]);
        }

        const aoa = [row1, row2, ...dataRows];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws['!freeze'] = { ySplit: 2 };
        ws['!views'] = [{ state: 'frozen', ySplit: 2 }];
        ws['!cols'] = [
            { wch: 15 },
            { wch: 28 },
            ...brands.map(() => ({ wch: 10 })),
            { wch: 28 },
            ...brands.map(() => ({ wch: 10 }))
        ];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Product Weights');
        XLSX.writeFile(wb, 'QC_Autofill_Product_Template.xlsx');
    };

    const downloadServiceTemplate = () => {
        const brands = availableBrands.length > 0 ? availableBrands : ['Brand A', 'Brand B'];
        const row1 = ['', '', ...brands, '', ...brands];
        const row2 = [
            'Brand & Model',
            'Service Positive',
            ...brands.map(() => 'Count'),
            'Service Negative',
            ...brands.map(() => 'Count')
        ];

        const maxItems = Math.max(SERVICE_POSITIVE_GROUPS.length, SERVICE_NEGATIVE_GROUPS.length);
        const dataRows: any[][] = [];
        for (let i = 0; i < maxItems; i++) {
            const leftItem = SERVICE_POSITIVE_GROUPS[i] || '';
            const rightItem = SERVICE_NEGATIVE_GROUPS[i] || '';
            const leftCounts = brands.map(() => 0);
            const rightCounts = brands.map(() => 0);
            dataRows.push(['', leftItem, ...leftCounts, rightItem, ...rightCounts]);
        }

        const aoa = [row1, row2, ...dataRows];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws['!freeze'] = { ySplit: 2 };
        ws['!views'] = [{ state: 'frozen', ySplit: 2 }];
        ws['!cols'] = [
            { wch: 15 },
            { wch: 28 },
            ...brands.map(() => ({ wch: 10 })),
            { wch: 28 },
            ...brands.map(() => ({ wch: 10 }))
        ];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Service Weights');
        XLSX.writeFile(wb, 'QC_Autofill_Service_Template.xlsx');
    };

    // ── EXCEL IMPORT ────────────────────────────────────────────────────
    const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        e.target.value = '';

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const data = new Uint8Array(evt.target?.result as ArrayBuffer);
                const wb = XLSX.read(data, { type: 'array' });
                const sheetName = wb.SheetNames[0];
                const ws = wb.Sheets[sheetName];
                const sheetRows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

                if (!sheetRows || sheetRows.length < 2) {
                    setImportError('Excel file is empty or does not contain required rows.');
                    return;
                }

                // Detect template type from header row
                let headerRowIdx = -1;
                let detectedType: 'product' | 'service' | null = null;
                for (let r = 0; r < Math.min(sheetRows.length, 10); r++) {
                    const rowStr = sheetRows[r].map(c => String(c ?? '')).join(' | ');
                    if (/service positive|service negative/i.test(rowStr)) {
                        headerRowIdx = r;
                        detectedType = 'service';
                        break;
                    } else if (/passive|issues/i.test(rowStr)) {
                        headerRowIdx = r;
                        detectedType = 'product';
                        break;
                    }
                }

                if (headerRowIdx === -1 || !detectedType) {
                    setImportError('Invalid template format. Could not find Product or Service header row.');
                    return;
                }

                const headerRow = sheetRows[headerRowIdx].map(c => String(c ?? '').trim());
                // Locate split index: first column index in headerRow whose text matches /issues|service negative/i
                const splitIdx = headerRow.findIndex(c => /issues|service negative/i.test(c));
                if (splitIdx <= 2) {
                    setImportError('Invalid template structure: split column not found or invalid.');
                    return;
                }

                // Brand band row is immediately above header row
                if (headerRowIdx === 0) {
                    setImportError('Invalid template format: brand band row above header is missing.');
                    return;
                }
                const brandRow = sheetRows[headerRowIdx - 1] || [];

                // Left brand columns = indices 2 ... splitIdx - 1
                const leftBrands: { brand: string; colIdx: number }[] = [];
                for (let c = 2; c < splitIdx; c++) {
                    const b = String(brandRow[c] ?? '').trim();
                    if (b) {
                        leftBrands.push({ brand: b, colIdx: c });
                    }
                }

                if (leftBrands.length === 0) {
                    setImportError('No brand columns found in the brand band.');
                    return;
                }

                // Right brand columns = indices splitIdx + 1 ... splitIdx + leftBrands.length
                const rightBrands: { brand: string; colIdx: number }[] = [];
                for (let i = 0; i < leftBrands.length; i++) {
                    const c = splitIdx + 1 + i;
                    const b = String(brandRow[c] ?? '').trim() || leftBrands[i].brand;
                    rightBrands.push({ brand: b, colIdx: c });
                }

                const distinctBrands = Array.from(new Set(leftBrands.map(x => x.brand)));
                const perBrand: Record<string, { left: Record<string, number>; right: Record<string, number> }> = {};
                distinctBrands.forEach(b => {
                    perBrand[b] = { left: {}, right: {} };
                });

                const unknownItems: string[] = [];

                for (let r = headerRowIdx + 1; r < sheetRows.length; r++) {
                    const row = sheetRows[r];
                    if (!row || row.length === 0) continue;

                    const leftItemRaw = String(row[1] ?? '').trim();
                    const rightItemRaw = String(row[splitIdx] ?? '').trim();

                    if (leftItemRaw) {
                        let matchedLeft: string | undefined;
                        if (detectedType === 'product') {
                            matchedLeft = POSITIVE_DRIVERS.find(d => d.toLowerCase() === leftItemRaw.toLowerCase());
                        } else {
                            matchedLeft = SERVICE_POSITIVE_GROUPS.find(g => g.toLowerCase() === leftItemRaw.toLowerCase());
                        }

                        if (matchedLeft) {
                            for (const lb of leftBrands) {
                                const val = Math.max(0, Math.floor(Number(row[lb.colIdx]) || 0));
                                if (val > 0) {
                                    perBrand[lb.brand].left[matchedLeft] = (perBrand[lb.brand].left[matchedLeft] || 0) + val;
                                }
                            }
                        } else {
                            unknownItems.push(leftItemRaw);
                        }
                    }

                    if (rightItemRaw) {
                        let matchedRight: string | undefined;
                        if (detectedType === 'product') {
                            matchedRight = L2_GROUPS.find(g => g.toLowerCase() === rightItemRaw.toLowerCase());
                        } else {
                            matchedRight = SERVICE_NEGATIVE_GROUPS.find(g => g.toLowerCase() === rightItemRaw.toLowerCase());
                        }

                        if (matchedRight) {
                            for (const rb of rightBrands) {
                                const val = Math.max(0, Math.floor(Number(row[rb.colIdx]) || 0));
                                if (val > 0) {
                                    perBrand[rb.brand].right[matchedRight] = (perBrand[rb.brand].right[matchedRight] || 0) + val;
                                }
                            }
                        } else {
                            unknownItems.push(rightItemRaw);
                        }
                    }
                }

                perBrandMapRef.current = perBrand;

                const aggLeft: Record<string, number> = {};
                const aggRight: Record<string, number> = {};
                distinctBrands.forEach(b => {
                    const pb = perBrand[b];
                    Object.entries(pb.left).forEach(([k, v]) => {
                        aggLeft[k] = (aggLeft[k] || 0) + v;
                    });
                    Object.entries(pb.right).forEach(([k, v]) => {
                        aggRight[k] = (aggRight[k] || 0) + v;
                    });
                });

                const initialShowLeft = (selectedBrand !== 'all' && perBrand[selectedBrand]) ? perBrand[selectedBrand].left : aggLeft;
                const initialShowRight = (selectedBrand !== 'all' && perBrand[selectedBrand]) ? perBrand[selectedBrand].right : aggRight;

                if (detectedType === 'product') {
                    setCategory('product');
                    setPositiveCounts(initialShowLeft);
                    setL2Counts(initialShowRight);
                } else {
                    setCategory('service');
                    setServicePositiveCounts(initialShowLeft);
                    setServiceNegativeCounts(initialShowRight);
                }

                const posItemCount = Object.keys(aggLeft).length;
                const negItemCount = Object.keys(aggRight).length;
                const itemLabelLeft = detectedType === 'product' ? 'positive item(s)' : 'service positive group(s)';
                const itemLabelRight = detectedType === 'product' ? 'L2 group(s)' : 'service negative group(s)';

                setImportSuccessMsg(
                    `Imported ${posItemCount} ${itemLabelLeft} and ${negItemCount} ${itemLabelRight} across ${distinctBrands.length} brand(s): ${distinctBrands.join(', ')}.`
                );
                if (unknownItems.length > 0) {
                    const first5 = unknownItems.slice(0, 5).join(', ');
                    setImportWarningMsg(
                        `Skipped ${unknownItems.length} unknown item(s): ${first5}${unknownItems.length > 5 ? '...' : ''}.`
                    );
                } else {
                    setImportWarningMsg(null);
                }
                setImportError(null);
            } catch (err: any) {
                console.error('Import excel error:', err);
                setImportError('Failed to parse Excel file: ' + (err.message || 'Unknown error'));
            }
        };
        reader.readAsArrayBuffer(file);
    };

    const toggleL2 = (name: string) => {
        setL2Counts(prev => {
            const n = { ...prev };
            if (n[name] !== undefined) delete n[name];
            else n[name] = 0;
            return n;
        });
    };

    const togglePos = (name: string) => {
        setPositiveCounts(prev => {
            const n = { ...prev };
            if (n[name] !== undefined) delete n[name];
            else n[name] = 0;
            return n;
        });
    };

    const toggleServicePos = (name: string) => {
        setServicePositiveCounts(prev => {
            const n = { ...prev };
            if (n[name] !== undefined) delete n[name];
            else n[name] = 0;
            return n;
        });
    };

    const toggleServiceNeg = (name: string) => {
        setServiceNegativeCounts(prev => {
            const n = { ...prev };
            if (n[name] !== undefined) delete n[name];
            else n[name] = 0;
            return n;
        });
    };

    const computePanelTotals = (counts: Record<string, number>, existingMap: Record<string, number> = {}) => {
        let addTotal = 0;
        let removeTotal = 0;
        if (mode === 'add') {
            Object.values(counts).forEach(enteredRaw => {
                addTotal += Math.max(0, Math.floor(Number(enteredRaw) || 0));
            });
        } else {
            Object.entries(counts).forEach(([k, enteredRaw]) => {
                const entered = Math.max(0, Math.floor(Number(enteredRaw) || 0));
                const existing = existingMap[k] || 0;
                const toRemove = Math.min(entered, existing);
                removeTotal += toRemove;
            });
        }
        const netChange = addTotal - removeTotal;
        return { addTotal, removeTotal, netChange };
    };

    const handleApply = () => {
        onApply({
            brand: selectedBrand,
            category: category === 'none' ? 'product' : category,
            mode,
            l2Weights: l2Counts,
            positiveWeights: positiveCounts,
            servicePositiveWeights: servicePositiveCounts,
            serviceNegativeWeights: serviceNegativeCounts,
            autoFillRemaining: mode === 'add' && autoFillRemaining
        });
        onClose();
    };

    const countInputStyle: React.CSSProperties = {
        width: '74px',
        padding: '3px 6px',
        border: '1px solid #cbd5e1',
        borderRadius: '5px',
        fontSize: '12px',
        fontWeight: 600,
        color: '#0f172a',
        textAlign: 'right'
    };

    const renderPanelFooter = (counts: Record<string, number>, existingMap: Record<string, number>) => {
        const { addTotal, removeTotal, netChange } = computePanelTotals(counts, existingMap);
        return (
            <div style={{
                marginTop: '12px',
                padding: '10px 12px',
                background: '#ffffff',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16a34a' }}>
                    <span>Add total:</span>
                    <strong>{addTotal} cell(s)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#dc2626' }}>
                    <span>Remove total:</span>
                    <strong>{removeTotal} cell(s)</strong>
                </div>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: '#0f172a',
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: '4px',
                    fontWeight: 700
                }}>
                    <span>Net change:</span>
                    <span>{netChange > 0 ? `+${netChange}` : netChange} cell(s)</span>
                </div>
            </div>
        );
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 2000,
            background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
            <div style={{
                background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '1050px',
                maxHeight: '94vh', display: 'flex', flexDirection: 'column',
                boxShadow: '0 20px 60px rgba(0,0,0,0.25)', overflow: 'hidden'
            }}>
                {/* Header */}
                <div style={{
                    padding: '16px 24px', borderBottom: '1px solid #e2e8f0',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: '#ffffff'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Sparkles size={20} color="#7c3aed" />
                        <div>
                            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
                                {category === 'none'
                                    ? 'Auto-Fill Weights by Count'
                                    : category === 'service'
                                        ? 'Auto-Fill Weights — Service (OK..OW / OX..PL)'
                                        : 'Auto-Fill Weights — Product (L2 + Drivers)'}
                            </h3>
                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                {totalRows} sheet row(s) loaded
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px'
                    }}>
                        <X size={20} color="#64748b" />
                    </button>
                </div>

                {/* Global Mode Segmented Control Bar */}
                <div style={{
                    padding: '10px 24px',
                    background: '#f8fafc',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                                Global Mode:
                            </span>
                            <div style={{
                                display: 'inline-flex',
                                background: '#e2e8f0',
                                borderRadius: '8px',
                                padding: '3px',
                                gap: '2px'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setMode('add')}
                                    style={{
                                        padding: '5px 14px',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        borderRadius: '6px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: mode === 'add' ? '#16a34a' : 'transparent',
                                        color: mode === 'add' ? '#ffffff' : '#475569',
                                        boxShadow: mode === 'add' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    <PlusCircle size={13} />
                                    Add
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMode('decrease')}
                                    style={{
                                        padding: '5px 14px',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        borderRadius: '6px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: mode === 'decrease' ? '#dc2626' : 'transparent',
                                        color: mode === 'decrease' ? '#ffffff' : '#475569',
                                        boxShadow: mode === 'decrease' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    <MinusCircle size={13} />
                                    Decrease
                                </button>
                            </div>
                        </div>

                        {/* Feature 1: Dynamic Brand Dropdown */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                                Brand:
                            </span>
                            <select
                                value={selectedBrand}
                                onChange={e => handleBrandSelect(e.target.value)}
                                style={{
                                    padding: '5px 10px',
                                    borderRadius: '6px',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color: '#0f172a',
                                    background: '#ffffff',
                                    cursor: 'pointer',
                                    minWidth: '150px'
                                }}
                            >
                                <option value="all">All brands</option>
                                {availableBrands.map(b => (
                                    <option key={b} value={b}>{b}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Feature 2 & 3: Template Downloads and Excel Import */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={downloadProductTemplate}
                            title="Download full Product auto-fill Excel template"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '5px 10px',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                color: '#1e40af',
                                background: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                borderRadius: '6px',
                                cursor: 'pointer'
                            }}
                        >
                            <Download size={13} /> Product Template
                        </button>
                        <button
                            type="button"
                            onClick={downloadServiceTemplate}
                            title="Download full Service auto-fill Excel template"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '5px 10px',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                color: '#065f46',
                                background: '#ecfdf5',
                                border: '1px solid #a7f3d0',
                                borderRadius: '6px',
                                cursor: 'pointer'
                            }}
                        >
                            <Download size={13} /> Service Template
                        </button>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            title="Import weight counts from Excel file"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '5px 11px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                color: '#ffffff',
                                background: '#7c3aed',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                boxShadow: '0 1px 2px rgba(124, 58, 237, 0.2)'
                            }}
                        >
                            <Upload size={13} /> Import Weights from Excel
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept=".xlsx,.xls,.csv"
                            onChange={handleImportExcel}
                            style={{ display: 'none' }}
                        />
                    </div>
                </div>

                {/* Import Status Banners */}
                {importSuccessMsg && (
                    <div style={{
                        background: '#f0fdf4',
                        borderBottom: '1px solid #bbf7d0',
                        color: '#166534',
                        padding: '8px 24px',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CheckCircle2 size={15} color="#16a34a" />
                            <span>{importSuccessMsg}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setImportSuccessMsg(null)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#166534', padding: '2px' }}
                        >
                            ×
                        </button>
                    </div>
                )}
                {importWarningMsg && (
                    <div style={{
                        background: '#fff7ed',
                        borderBottom: '1px solid #fed7aa',
                        color: '#9a3412',
                        padding: '8px 24px',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <AlertCircle size={15} color="#ea580c" />
                            <span>{importWarningMsg}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setImportWarningMsg(null)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9a3412', padding: '2px' }}
                        >
                            ×
                        </button>
                    </div>
                )}
                {importError && (
                    <div style={{
                        background: '#fef2f2',
                        borderBottom: '1px solid #fecaca',
                        color: '#991b1b',
                        padding: '8px 24px',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <AlertCircle size={15} color="#dc2626" />
                            <span>{importError}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setImportError(null)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#991b1b', padding: '2px' }}
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Body */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
                    {category === 'none' && (
                        <div style={{ textAlign: 'center', padding: '24px 20px' }}>
                            <p style={{ marginTop: 0, color: '#334155', fontSize: '14.5px', fontWeight: 600 }}>
                                Choose a category to configure {mode === 'add' ? 'Add' : 'Decrease'} count-based weights:
                            </p>
                            <p style={{ color: '#64748b', fontSize: '12px', marginTop: '-4px', maxWidth: '640px', margin: '0 auto 24px auto', lineHeight: 1.5 }}>
                                {mode === 'add'
                                    ? 'Enter counts to ADD into available empty cells. L2 Complaint groups are placed into empty slots (DF..EM) with follow-ups filled.'
                                    : 'Enter count to DELETE. Clears cells rightmost-first (capped at existing count) and corresponding follow-ups are cleared.'}
                            </p>
                            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '16px' }}>
                                <button
                                    onClick={() => setCategory('service')}
                                    className="modern-btn modern-btn-primary"
                                    style={{ padding: '18px 36px', fontSize: '15px' }}
                                >
                                    Service (OK..OW / OX..PL)
                                </button>
                                <button
                                    onClick={() => setCategory('product')}
                                    className="modern-btn modern-btn-primary"
                                    style={{ padding: '18px 36px', fontSize: '15px' }}
                                >
                                    Product (L2 + Drivers)
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Product Category Configuration */}
                    {category === 'product' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            {/* Positive Drivers (AU..BM) */}
                            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ marginBottom: '8px' }}>
                                    <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', color: '#1e293b', fontWeight: 700 }}>
                                        Positive Drivers (AU..BM)
                                    </h4>
                                    <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>
                                        {mode === 'add'
                                            ? 'Enter count to ADD (fills empty rows top-to-bottom).'
                                            : 'Enter count to DELETE (clears filled rows top-to-bottom).'}
                                    </p>
                                </div>

                                <div style={{ maxHeight: '380px', overflowY: 'auto', flex: 1, paddingRight: '4px' }}>
                                    {POSITIVE_DRIVERS.map(name => {
                                        const isChecked = positiveCounts[name] !== undefined;
                                        const existing = existingCounts.positive?.[name] || 0;
                                        const entered = isChecked ? Math.max(0, Math.floor(Number(positiveCounts[name]) || 0)) : 0;
                                        const previewTarget = mode === 'add'
                                            ? existing + entered
                                            : existing - Math.min(entered, existing);

                                        return (
                                            <div
                                                key={name}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    marginBottom: '6px',
                                                    padding: '4px 6px',
                                                    borderRadius: '6px',
                                                    background: isChecked ? '#ffffff' : 'transparent',
                                                    border: isChecked ? '1px solid #cbd5e1' : '1px solid transparent'
                                                }}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => togglePos(name)}
                                                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
                                                >
                                                    {isChecked
                                                        ? <CheckSquare size={16} color="#2563eb" />
                                                        : <Square size={16} color="#94a3b8" />}
                                                </button>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <span style={{ fontSize: '12.5px', color: '#0f172a', fontWeight: isChecked ? 600 : 400 }}>
                                                        {name}
                                                    </span>
                                                    <span style={{ fontSize: '11px', color: '#64748b', marginLeft: '6px' }}>
                                                        (existing: {existing})
                                                    </span>
                                                    {isChecked && (
                                                        <span style={{
                                                            fontSize: '11px',
                                                            marginLeft: '6px',
                                                            fontWeight: 700,
                                                            color: mode === 'add' ? '#16a34a' : '#dc2626'
                                                        }}>
                                                            → {previewTarget}
                                                        </span>
                                                    )}
                                                </div>
                                                {isChecked && (
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        value={positiveCounts[name] === 0 ? '' : positiveCounts[name]}
                                                        onChange={e => setPositiveCounts(p => ({
                                                            ...p,
                                                            [name]: Math.max(0, Math.floor(Number(e.target.value) || 0))
                                                        }))}
                                                        style={countInputStyle}
                                                        placeholder={mode === 'add' ? 'add' : 'delete'}
                                                    />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {renderPanelFooter(positiveCounts, existingCounts.positive || {})}
                            </div>

                            {/* L2 Complaint Groups */}
                            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ marginBottom: '8px' }}>
                                    <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', color: '#1e293b', fontWeight: 700 }}>
                                        Complaint Groups (L2: DF..EM)
                                    </h4>
                                    <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>
                                        {mode === 'add'
                                            ? 'Enter count to ADD (placed in empty slot DF..EM, max 4/row, no dupes).'
                                            : 'Enter count to DELETE (clears rightmost slot EM..DF first + follow-ups).'}
                                    </p>
                                </div>

                                <div style={{ maxHeight: '380px', overflowY: 'auto', flex: 1, paddingRight: '4px' }}>
                                    {L2_GROUPS.map(name => {
                                        const isChecked = l2Counts[name] !== undefined;
                                        const existing = existingCounts.l2?.[name] || 0;
                                        const entered = isChecked ? Math.max(0, Math.floor(Number(l2Counts[name]) || 0)) : 0;
                                        const previewTarget = mode === 'add'
                                            ? existing + entered
                                            : existing - Math.min(entered, existing);

                                        return (
                                            <div
                                                key={name}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    marginBottom: '6px',
                                                    padding: '4px 6px',
                                                    borderRadius: '6px',
                                                    background: isChecked ? '#ffffff' : 'transparent',
                                                    border: isChecked ? '1px solid #cbd5e1' : '1px solid transparent'
                                                }}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => toggleL2(name)}
                                                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
                                                >
                                                    {isChecked
                                                        ? <CheckSquare size={16} color="#2563eb" />
                                                        : <Square size={16} color="#94a3b8" />}
                                                </button>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <span style={{ fontSize: '12.5px', color: '#0f172a', fontWeight: isChecked ? 600 : 400 }}>
                                                        {name}
                                                    </span>
                                                    <span style={{ fontSize: '11px', color: '#64748b', marginLeft: '6px' }}>
                                                        (existing: {existing})
                                                    </span>
                                                    {isChecked && (
                                                        <span style={{
                                                            fontSize: '11px',
                                                            marginLeft: '6px',
                                                            fontWeight: 700,
                                                            color: mode === 'add' ? '#16a34a' : '#dc2626'
                                                        }}>
                                                            → {previewTarget}
                                                        </span>
                                                    )}
                                                </div>
                                                {isChecked && (
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="1"
                                                        value={l2Counts[name] === 0 ? '' : l2Counts[name]}
                                                        onChange={e => setL2Counts(p => ({
                                                            ...p,
                                                            [name]: Math.max(0, Math.floor(Number(e.target.value) || 0))
                                                        }))}
                                                        style={countInputStyle}
                                                        placeholder={mode === 'add' ? 'add' : 'delete'}
                                                    />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {renderPanelFooter(l2Counts, existingCounts.l2 || {})}
                            </div>
                        </div>
                    )}

                    {/* Service Category Configuration */}
                    {category === 'service' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            {/* Service Positive Drivers */}
                            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                    <h4 style={{ margin: 0, fontSize: '14px', color: '#1e293b', fontWeight: 700 }}>
                                        Service Positive (OK..OW)
                                    </h4>
                                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                                        {Object.keys(servicePositiveCounts).length} selected
                                    </span>
                                </div>
                                <p style={{ margin: '0 0 10px 0', fontSize: '11px', color: '#64748b' }}>
                                    {mode === 'add'
                                        ? 'Enter count to ADD (fills empty cells top-to-bottom).'
                                        : 'Enter count to DELETE (clears filled cells top-to-bottom).'}
                                </p>

                                <div style={{ maxHeight: '380px', overflowY: 'auto', flex: 1, paddingRight: '4px' }}>
                                    {SERVICE_POSITIVE_GROUPS.map(name => {
                                        const colName = WORKSHOP_POSITIVE_L2_TO_COL[name];
                                        const isChecked = servicePositiveCounts[name] !== undefined;
                                        const existing = existingCounts.servicePositive?.[name] || 0;
                                        const entered = isChecked ? Math.max(0, Math.floor(Number(servicePositiveCounts[name]) || 0)) : 0;
                                        const previewTarget = mode === 'add'
                                            ? existing + entered
                                            : existing - Math.min(entered, existing);

                                        return (
                                            <div
                                                key={name}
                                                style={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    marginBottom: '8px',
                                                    padding: '6px 8px',
                                                    borderRadius: '6px',
                                                    background: isChecked ? '#ffffff' : 'transparent',
                                                    border: isChecked ? '1px solid #cbd5e1' : '1px solid transparent'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleServicePos(name)}
                                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
                                                    >
                                                        {isChecked
                                                            ? <CheckSquare size={16} color="#2563eb" />
                                                            : <Square size={16} color="#94a3b8" />}
                                                    </button>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <span style={{ fontSize: '12.5px', color: '#0f172a', fontWeight: isChecked ? 600 : 400 }}>
                                                            {name}
                                                        </span>
                                                        <span style={{ fontSize: '11px', color: '#64748b', marginLeft: '6px' }}>
                                                            (existing: {existing})
                                                        </span>
                                                        {isChecked && (
                                                            <span style={{
                                                                fontSize: '11px',
                                                                fontWeight: 700,
                                                                color: mode === 'add' ? '#16a34a' : '#dc2626'
                                                            }}>
                                                                → {previewTarget}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {isChecked && (
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="1"
                                                            value={servicePositiveCounts[name] === 0 ? '' : servicePositiveCounts[name]}
                                                            onChange={e => setServicePositiveCounts(p => ({
                                                                ...p,
                                                                [name]: Math.max(0, Math.floor(Number(e.target.value) || 0))
                                                            }))}
                                                            style={countInputStyle}
                                                            placeholder={mode === 'add' ? 'add' : 'delete'}
                                                        />
                                                    )}
                                                </div>
                                                {colName && (
                                                    <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '2px', marginLeft: '24px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={colName}>
                                                        ↳ {colName}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {renderPanelFooter(servicePositiveCounts, existingCounts.servicePositive || {})}
                            </div>

                            {/* Service Negative Drivers */}
                            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                    <h4 style={{ margin: 0, fontSize: '14px', color: '#1e293b', fontWeight: 700 }}>
                                        Service Negative (OX..PL)
                                    </h4>
                                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                                        {Object.keys(serviceNegativeCounts).length} selected
                                    </span>
                                </div>
                                <p style={{ margin: '0 0 10px 0', fontSize: '11px', color: '#64748b' }}>
                                    {mode === 'add'
                                        ? 'Enter count to ADD (fills empty cells top-to-bottom).'
                                        : 'Enter count to DELETE (clears filled cells top-to-bottom).'}
                                </p>

                                <div style={{ maxHeight: '380px', overflowY: 'auto', flex: 1, paddingRight: '4px' }}>
                                    {SERVICE_NEGATIVE_GROUPS.map(name => {
                                        const colName = resolveServiceNegCol(name);
                                        const isChecked = serviceNegativeCounts[name] !== undefined;
                                        const existing = existingCounts.serviceNegative?.[name] || 0;
                                        const entered = isChecked ? Math.max(0, Math.floor(Number(serviceNegativeCounts[name]) || 0)) : 0;
                                        const previewTarget = mode === 'add'
                                            ? existing + entered
                                            : existing - Math.min(entered, existing);

                                        return (
                                            <div
                                                key={name}
                                                style={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    marginBottom: '8px',
                                                    padding: '6px 8px',
                                                    borderRadius: '6px',
                                                    background: isChecked ? '#ffffff' : 'transparent',
                                                    border: isChecked ? '1px solid #cbd5e1' : '1px solid transparent'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleServiceNeg(name)}
                                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
                                                    >
                                                        {isChecked
                                                            ? <CheckSquare size={16} color="#2563eb" />
                                                            : <Square size={16} color="#94a3b8" />}
                                                    </button>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <span style={{ fontSize: '12.5px', color: '#0f172a', fontWeight: isChecked ? 600 : 400 }}>
                                                            {name}
                                                        </span>
                                                        <span style={{ fontSize: '11px', color: '#64748b', marginLeft: '6px' }}>
                                                            (existing: {existing})
                                                        </span>
                                                        {isChecked && (
                                                            <span style={{
                                                                fontSize: '11px',
                                                                fontWeight: 700,
                                                                color: mode === 'add' ? '#16a34a' : '#dc2626'
                                                            }}>
                                                                → {previewTarget}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {isChecked && (
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="1"
                                                            value={serviceNegativeCounts[name] === 0 ? '' : serviceNegativeCounts[name]}
                                                            onChange={e => setServiceNegativeCounts(p => ({
                                                                ...p,
                                                                [name]: Math.max(0, Math.floor(Number(e.target.value) || 0))
                                                            }))}
                                                            style={countInputStyle}
                                                            placeholder={mode === 'add' ? 'add' : 'delete'}
                                                        />
                                                    )}
                                                </div>
                                                {colName && (
                                                    <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '2px', marginLeft: '24px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={colName}>
                                                        ↳ {colName}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {renderPanelFooter(serviceNegativeCounts, existingCounts.serviceNegative || {})}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {category !== 'none' && (
                    <div style={{
                        padding: '16px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'
                    }}>
                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '13px',
                            cursor: mode === 'add' ? 'pointer' : 'not-allowed',
                            opacity: mode === 'add' ? 1 : 0.4
                        }}>
                            <input
                                type="checkbox"
                                disabled={mode === 'decrease'}
                                checked={mode === 'add' && autoFillRemaining}
                                onChange={e => setAutoFillRemaining(e.target.checked)}
                            />
                            <span>
                                {category === 'product'
                                    ? 'Also auto-fill remaining empty L2 rows with random L2s'
                                    : 'Also auto-fill remaining unassigned rows with random Service drivers'}
                                {mode === 'decrease' && ' (Disabled in Decrease mode)'}
                            </span>
                        </label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                type="button"
                                className="modern-btn modern-btn-outline"
                                onClick={() => setCategory('none')}
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                className="modern-btn modern-btn-primary"
                                onClick={handleApply}
                            >
                                <Sparkles size={14} /> Apply & Fill
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WeightageModal;
