import type { FormEvent } from 'react'
import type { ConditionalOperator, ConditionalRule } from '../types'

type OperatorChoice = { value: ConditionalOperator; label: string }

type RuleDraft = {
  label: string
  range: string
  operator: ConditionalOperator
  value: string
  secondary: string
  fillColor: string
  textColor: string
}

type ConditionalFormattingPanelProps = {
  hidden?: boolean
  operatorChoices: OperatorChoice[]
  draft: RuleDraft
  rules: ConditionalRule[]
  onDraftChange: (patch: Partial<RuleDraft>) => void
  onAddRule: (event: FormEvent) => void
  onRemoveRule: (ruleId: string) => void
}

export function ConditionalFormattingPanel({
  hidden = false,
  operatorChoices,
  draft,
  rules,
  onDraftChange,
  onAddRule,
  onRemoveRule,
}: ConditionalFormattingPanelProps) {
  return (
    <aside id="conditional-formatting" className="rules-panel" hidden={hidden}>
      <h2>Conditional Formatting</h2>
      <form onSubmit={onAddRule}>
        <label>
          Label
          <input value={draft.label} onChange={(event) => onDraftChange({ label: event.target.value })} required />
        </label>
        <label>
          Range
          <input value={draft.range} onChange={(event) => onDraftChange({ range: event.target.value })} required />
        </label>
        <label>
          Operator
          <select
            value={draft.operator}
            onChange={(event) => onDraftChange({ operator: event.target.value as ConditionalOperator })}
          >
            {operatorChoices.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Value
          <input value={draft.value} onChange={(event) => onDraftChange({ value: event.target.value })} required />
        </label>
        {draft.operator === 'between' ? (
          <label>
            Max Value
            <input
              value={draft.secondary}
              onChange={(event) => onDraftChange({ secondary: event.target.value })}
              required
            />
          </label>
        ) : null}
        <label>
          Fill Color
          <input
            type="color"
            value={draft.fillColor}
            onChange={(event) => onDraftChange({ fillColor: event.target.value })}
          />
        </label>
        <label>
          Text Color
          <input
            type="color"
            value={draft.textColor}
            onChange={(event) => onDraftChange({ textColor: event.target.value })}
          />
        </label>
        <button type="submit">Add Rule</button>
      </form>

      <ul className="rule-list">
        {rules.map((rule) => (
          <li key={rule.id}>
            <div>
              <strong>{rule.label}</strong>
              <small>
                {rule.range} · {rule.operator} · {rule.value}
                {rule.operator === 'between' ? ` and ${rule.secondaryValue}` : ''}
              </small>
            </div>
            <button type="button" onClick={() => onRemoveRule(rule.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
