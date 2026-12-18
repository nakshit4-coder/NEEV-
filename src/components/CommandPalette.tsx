import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, BookOpen, Users, LayoutDashboard, X } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useAuth } from '../contexts/AuthContext';
import { ROLE_HOME_ROUTE } from '../data/demoAccounts';

import { ALL_ERP_MODULES, canAccessErpWorkspace, hasErpPermission } from '../services/rbac';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<Props> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const { db } = useStore();
  const { user, loginAsRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = [
      { label: 'Home Page', sub: 'Public Website', to: '/', icon: 'page' },
      { label: 'All Courses', sub: 'JEE, NEET, Foundation, Dropper', to: '/courses', icon: 'course' },
      { label: 'NEEV Talent Search Exam (Scholarships)', sub: 'Up to 100% Scholarship', to: '/scholarships', icon: 'page' },
      { label: 'Explore Demo (All Portals & ERP)', sub: '1-Click Role Switcher', to: '/explore-demo', icon: 'portal' },
      { label: 'Apply for Admission', sub: 'Online Admission Form', to: '/apply', icon: 'page' },
      { label: 'Study Resources & PYQs', sub: 'Downloadable Demo Notes', to: '/study-resources', icon: 'course' },
    ];

    const matchedErpMods =
      user && canAccessErpWorkspace(user.role)
        ? ALL_ERP_MODULES.filter(
            (m) =>
              hasErpPermission(db.permissions, user.role, m.key, 'view') &&
              (!q || m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q))
          )
            .slice(0, 5)
            .map((m) => ({
              label: `ERP · ${m.label}`,
              sub: m.group,
              to: `/erp/${m.key}`,
              icon: 'portal',
            }))
        : [];

    const matchedCourses = db.courses
      .filter((c) => c.published && (!q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)))
      .slice(0, 4)
      .map((c) => ({
        label: c.title,
        sub: `${c.category} · ${c.duration}`,
        to: `/courses/${c.slug}`,
        icon: 'course',
      }));

    const matchedPages = pages.filter((p) => !q || p.label.toLowerCase().includes(q) || p.sub.toLowerCase().includes(q));

    const isStaff = user && !['student', 'parent'].includes(user.role);

    const matchedStudents =
      isStaff && q.length >= 2
        ? db.students
            .filter((s) => s.name.toLowerCase().includes(q) || s.studentCode.toLowerCase().includes(q))
            .slice(0, 4)
            .map((s) => ({
              label: `${s.name} (${s.studentCode})`,
              sub: `Class ${s.currentClass} · Student 360°`,
              to: canAccessErpWorkspace(user.role) ? '/erp/students' : '/portal/admin',
              icon: 'student',
            }))
        : [];

    const matchedEmployees =
      isStaff && q.length >= 2 && hasErpPermission(db.permissions, user.role, 'hr', 'view')
        ? db.employees
            .filter((e) => e.name.toLowerCase().includes(q) || e.empCode.toLowerCase().includes(q))
            .slice(0, 3)
            .map((e) => ({
              label: `${e.name} (${e.empCode})`,
              sub: `${e.designation} · HR Roster`,
              to: '/erp/hr',
              icon: 'student',
            }))
        : [];

    const matchedInventory =
      isStaff && q.length >= 2 && hasErpPermission(db.permissions, user.role, 'inventory', 'view')
        ? db.inventoryItems
            .filter((i) => i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
            .slice(0, 3)
            .map((i) => ({
              label: `${i.name} (${i.sku})`,
              sub: `Stock: ${i.currentStock} ${i.uom}`,
              to: '/erp/inventory',
              icon: 'course',
            }))
        : [];

    return [...matchedErpMods, ...matchedPages, ...matchedCourses, ...matchedStudents, ...matchedEmployees, ...matchedInventory];
  }, [query, db.courses, db.students, db.employees, db.inventoryItems, db.permissions, user]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[85] flex items-start justify-center pt-[12vh] bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, pages, or portals (Esc to close)..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1" aria-label="Close search">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-slate-800/60">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No matching results found.</p>
          ) : (
            results.map((item, idx) => (
              <button
                key={`${item.to}-${idx}`}
                onClick={() => {
                  navigate(item.to);
                  onClose();
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.icon === 'course' && <BookOpen className="w-4 h-4 text-[#2563EB] shrink-0" />}
                  {item.icon === 'student' && <Users className="w-4 h-4 text-emerald-600 shrink-0" />}
                  {(item.icon === 'page' || item.icon === 'portal') && <LayoutDashboard className="w-4 h-4 text-slate-500 shrink-0" />}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{item.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.sub}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Quick Demo Switch:</span>
          <div className="flex flex-wrap gap-1.5">
            {(['student', 'parent', 'faculty', 'institute_admin'] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  loginAsRole(r);
                  navigate(ROLE_HOME_ROUTE[r]);
                  onClose();
                }}
                className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] text-slate-700 dark:text-slate-300 font-medium"
              >
                {r.replace('institute_', '')}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
