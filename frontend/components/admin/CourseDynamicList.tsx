'use client';

/**
 * CourseDynamicList Component (T185)
 * Reusable component สำหรับจัดการรายการแบบ bullet-list
 * ใช้สำหรับ: สิ่งที่จะได้เรียนรู้ (learnItems), กลุ่มเป้าหมาย (audience), ข้อกำหนดเบื้องต้น (prerequisites)
 * รองรับการเพิ่ม/ลบ/แก้ไข item พร้อมบันทึก order อัตโนมัติ
 */

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

/**
 * ข้อมูล item ในรายการ
 */
export interface DynamicListItem {
  id: string;
  text: string;
  order: number;
}

/**
 * Props สำหรับ CourseDynamicList
 */
export interface CourseDynamicListProps {
  /** ชื่อรายการ (สำหรับแสดงใน label) */
  title: string;
  /** รายการข้อมูลเริ่มต้น */
  items: DynamicListItem[];
  /** Callback เมื่อรายการเปลี่ยนแปลง */
  onChange: (_items: DynamicListItem[]) => void;
  /** ข้อความ placeholder สำหรับ input */
  placeholder?: string;
  /** ข้อความ helper ใต้ input */
  helperText?: string;
  /** จำนวน item สูงสุด */
  maxItems?: number;
  /** CSS classes เพิ่มเติม */
  className?: string;
}

/**
 * สร้าง ID แบบ unique สำหรับ item ใหม่
 */
function generateId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * CourseDynamicList Component
 * Component จัดการรายการแบบ dynamic (เพิ่ม/ลบ/เรียงลำดับ)
 */
export default function CourseDynamicList({
  title,
  items,
  onChange,
  placeholder = 'กรอกข้อความ...',
  helperText,
  maxItems = 20,
  className,
}: CourseDynamicListProps) {
  // State สำหรับ input ของ item ใหม่
  const [newItemText, setNewItemText] = useState('');

  // State สำหรับ item ที่กำลังแก้ไข
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // State สำหรับ error message
  const [error, setError] = useState<string | null>(null);

  /**
   * เรียงลำดับ items ตาม order
   */
  const sortedItems = [...items].sort((a, b) => a.order - b.order);

  /**
   * เพิ่ม item ใหม่
   */
  const handleAddItem = useCallback(() => {
    if (!newItemText.trim()) {
      setError('กรุณากรอกข้อความก่อนเพิ่มรายการ');
      return;
    }

    if (items.length >= maxItems) {
      setError(`สามารถเพิ่มได้สูงสุด ${maxItems} รายการ`);
      return;
    }

    const newItem: DynamicListItem = {
      id: generateId(),
      text: newItemText.trim(),
      order: items.length,
    };

    const updatedItems = [...items, newItem];
    onChange(updatedItems);
    setNewItemText('');
    setError(null);
  }, [newItemText, items, maxItems, onChange]);

  /**
   * ลบ item
   */
  const handleDeleteItem = useCallback((id: string) => {
    const filteredItems = items.filter(item => item.id !== id);
    // Recalculate order
    const updatedItems = filteredItems.map((item, index) => ({
      ...item,
      order: index,
    }));
    onChange(updatedItems);

    // ยกเลิกการแก้ไขถ้ากำลังแก้ไข item นี้อยู่
    if (editingId === id) {
      setEditingId(null);
      setEditText('');
    }
  }, [items, onChange, editingId]);

  /**
   * เริ่มแก้ไข item
   */
  const handleStartEdit = useCallback((item: DynamicListItem) => {
    setEditingId(item.id);
    setEditText(item.text);
    setError(null);
  }, []);

  /**
   * บันทึกการแก้ไข item
   */
  const handleSaveEdit = useCallback(() => {
    if (!editText.trim()) {
      setError('ข้อความไม่สามารถว่างได้');
      return;
    }

    const updatedItems = items.map(item =>
      item.id === editingId
        ? { ...item, text: editText.trim() }
        : item
    );

    onChange(updatedItems);
    setEditingId(null);
    setEditText('');
    setError(null);
  }, [editText, items, editingId, onChange]);

  /**
   * ยกเลิกการแก้ไข
   */
  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditText('');
    setError(null);
  }, []);

  /**
   * ย้าย item ขึ้น
   */
  const handleMoveUp = useCallback((index: number) => {
    if (index === 0) return;

    const newItems = [...sortedItems];
    [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];

    // Recalculate order
    const updatedItems = newItems.map((item, idx) => ({
      ...item,
      order: idx,
    }));

    onChange(updatedItems);
  }, [sortedItems, onChange]);

  /**
   * ย้าย item ลง
   */
  const handleMoveDown = useCallback((index: number) => {
    if (index === sortedItems.length - 1) return;

    const newItems = [...sortedItems];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];

    // Recalculate order
    const updatedItems = newItems.map((item, idx) => ({
      ...item,
      order: idx,
    }));

    onChange(updatedItems);
  }, [sortedItems, onChange]);

  /**
   * จัดการกด Enter เพื่อเพิ่ม item
   */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddItem();
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        <span className="text-sm text-gray-500">
          {items.length} / {maxItems} รายการ
        </span>
      </div>

      {/* Add New Item */}
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder={placeholder}
            value={newItemText}
            onChange={(e) => {
              setNewItemText(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={handleKeyDown}
            helperText={helperText}
          />
        </div>
        <Button
          type="button"
          onClick={handleAddItem}
          disabled={!newItemText.trim() || items.length >= maxItems}
          className="self-start"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {/* Items List */}
      <div className="space-y-2">
        {sortedItems.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <p className="text-gray-500 text-sm">
              ยังไม่มีรายการ กรุณาเพิ่มรายการใหม่
            </p>
          </div>
        ) : (
          sortedItems.map((item, index) => (
            <div
              key={item.id}
              className={cn(
                'flex items-center gap-2 p-3 rounded-lg border transition-colors',
                editingId === item.id
                  ? 'bg-primary-50 border-primary-200'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              )}
            >
              {/* Bullet / Number */}
              <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-sm font-medium text-gray-500 bg-gray-100 rounded-full">
                {index + 1}
              </span>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {editingId === item.id ? (
                  <Input
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveEdit();
                      }
                    }}
                    className="w-full"
                    autoFocus
                  />
                ) : (
                  <p className="text-sm text-gray-900 truncate">{item.text}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                {editingId === item.id ? (
                  <>
                    {/* Save Button */}
                    <button
                      type="button"
                      onClick={handleSaveEdit}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                      title="บันทึก"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                    {/* Cancel Button */}
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors"
                      title="ยกเลิก"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <>
                    {/* Edit Button */}
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="แก้ไข"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>

                    {/* Move Up Button */}
                    <button
                      type="button"
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors disabled:opacity-30"
                      title="ย้ายขึ้น"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    </button>

                    {/* Move Down Button */}
                    <button
                      type="button"
                      onClick={() => handleMoveDown(index)}
                      disabled={index === sortedItems.length - 1}
                      className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors disabled:opacity-30"
                      title="ย้ายลง"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="ลบ"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
