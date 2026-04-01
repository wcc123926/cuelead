import { useState } from 'react';
import { Globe, Briefcase, PenTool, Home, Users, Settings } from 'lucide-react';
import { PRESETS } from '../../lib/presets';
import { execute } from '../../db/adapter';
import * as queries from '../../db/queries';
import { useLeadStore } from '../../stores/leadStore';

const ICONS = { Globe, Briefcase, PenTool, Home, Users, Settings };

export default function OnboardingModal({ onComplete }) {
  const [selected, setSelected] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [applying, setApplying] = useState(false);
  const initConfig = useLeadStore((s) => s.initConfig);

  const applyPreset = async (preset) => {
    setApplying(true);
    try {
      // 1. Clear default pipeline stages
      await execute('DELETE FROM pipeline_stages', []);

      // 2. Insert preset stages
      for (let i = 0; i < preset.stages.length; i++) {
        const s = preset.stages[i];
        await queries.createPipelineStage({
          key: s.key,
          label: s.label,
          color: s.color,
          sort_order: i + 1,
          is_terminal: s.is_terminal,
        });
      }

      // 3. Insert preset custom fields
      for (let i = 0; i < preset.fields.length; i++) {
        const f = preset.fields[i];
        await queries.createCustomFieldDefinition({
          name: f.name,
          field_key: f.field_key,
          field_type: f.field_type,
          options: f.options ? JSON.stringify(f.options) : null,
          sort_order: i + 1,
        });
      }

      // 4. Mark onboarding complete
      await queries.setSetting('onboarding_complete', '1');
      await queries.setSetting('preset', preset.id);

      // 5. Reload config into store
      await initConfig();

      onComplete();
    } catch (e) {
      console.error('Failed to apply preset:', e);
      setApplying(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      background: 'var(--color-bg-base)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 40,
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 0, marginBottom: 8 }}>
          <span style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-accent)', fontFamily: "'Geist Sans', sans-serif" }}>Cue</span>
          <span style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: "'Geist Sans', sans-serif" }}>lead</span>
        </div>
        <h2 style={{
          fontSize: 18,
          fontWeight: 600,
          color: 'var(--color-text-primary)',
          fontFamily: "'Geist Sans', sans-serif",
          margin: '0 0 6px',
        }}>
          Choose your workflow
        </h2>
        <p style={{
          fontSize: 13,
          color: 'var(--color-text-secondary)',
          fontFamily: "'Geist Sans', sans-serif",
          margin: 0,
          maxWidth: 420,
        }}>
          Pick a preset that matches your industry. This sets up your pipeline stages and custom fields.
          You can always change everything later in Settings.
        </p>
      </div>

      {/* Preset Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12,
        maxWidth: 720,
        width: '100%',
      }}>
        {PRESETS.map((preset) => {
          const isSelected = selected === preset.id;
          const isHovered = hoveredId === preset.id;
          const Icon = ICONS[preset.icon];
          return (
            <button
              key={preset.id}
              onClick={() => setSelected(preset.id)}
              onMouseEnter={() => setHoveredId(preset.id)}
              onMouseLeave={() => setHoveredId(null)}
              disabled={applying}
              style={{
                background: isSelected
                  ? 'var(--color-accent-muted)'
                  : isHovered
                    ? 'var(--color-bg-overlay)'
                    : 'var(--color-bg-elevated)',
                border: isSelected ? '2px solid var(--color-accent)' : '2px solid transparent',
                borderRadius: 12,
                padding: 20,
                cursor: applying ? 'wait' : 'pointer',
                textAlign: 'left',
                transition: 'border-color 150ms, background 200ms, transform 200ms, box-shadow 200ms',
                transform: isHovered && !isSelected ? 'translateY(-3px)' : 'translateY(0)',
                boxShadow: isHovered && !isSelected
                  ? '0 8px 24px rgba(0,0,0,0.25)'
                  : isSelected
                    ? '0 4px 16px rgba(121,132,216,0.2)'
                    : 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                opacity: applying ? 0.6 : 1,
              }}
            >
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: isSelected ? 'var(--color-accent)' : 'var(--color-bg-surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 200ms',
              }}>
                {Icon && <Icon size={20} style={{ color: isSelected ? '#fff' : 'var(--color-text-secondary)', transition: 'color 200ms' }} />}
              </div>
              <div style={{
                fontSize: 14,
                fontWeight: 600,
                color: isSelected ? 'var(--color-accent)' : 'var(--color-text-primary)',
                fontFamily: "'Geist Sans', sans-serif",
              }}>
                {preset.label}
              </div>
              <div style={{
                fontSize: 12,
                color: 'var(--color-text-secondary)',
                fontFamily: "'Geist Sans', sans-serif",
                lineHeight: 1.4,
              }}>
                {preset.description}
              </div>
              {/* Stage preview */}
              <div style={{ display: 'flex', gap: 3, marginTop: 4, flexWrap: 'wrap' }}>
                {preset.stages.map((s) => (
                  <span
                    key={s.key}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: s.color,
                      flexShrink: 0,
                    }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Action Button */}
      <button
        disabled={!selected || applying}
        onClick={() => {
          const preset = PRESETS.find((p) => p.id === selected);
          if (preset) applyPreset(preset);
        }}
        style={{
          marginTop: 28,
          background: selected ? 'var(--color-accent)' : 'var(--color-bg-elevated)',
          color: selected ? '#fff' : 'var(--color-text-tertiary)',
          border: 'none',
          borderRadius: 10,
          padding: '12px 40px',
          fontSize: 14,
          fontWeight: 600,
          fontFamily: "'Geist Sans', sans-serif",
          cursor: selected && !applying ? 'pointer' : 'default',
          transition: 'background 150ms, color 150ms',
          opacity: applying ? 0.7 : 1,
        }}
      >
        {applying ? 'Setting up...' : 'Get Started'}
      </button>
    </div>
  );
}
