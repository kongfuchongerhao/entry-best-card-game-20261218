# Competition Scorecard (`SCORECARD.md`)

> **规则**：由 `gate1-scout.mjs <slug> --out SCORECARD.md` 自动生成。禁止篡改 Gate 0/1 锁死字段与 `gate1_fingerprint`。

## Gate 0: 选场 EV 与预算帽
- **slug**: `best-card-game-20261218-0000`
- **category**: `Games`
- **track_type**: `VISUAL_GAME`
- **assigned_model_tier**: `STRONG`
- **required_track_skill**: `skills/tracks/game-design/SKILL.md`
- **override_strong_proof**: `false`
- **prize_total_usd**: `100.00`
- **paid_places**: `50`
- **min_prize_at_paid_line_usd**: `1.00`
- **entry_fee_usd**: `0.00`
- **current_submissions**: `8`
- **opens_at_cst**: `2026-12-18 08:00 CST`
- **accepting_submissions**: `true`
- **build_session_start_cst**: `2026-12-18 08:06 CST`
- **deadline_cst**: `2026-12-19 08:00 CST`
- **budget_cap_usd**: `1.00`

## Gate 1: 评分函数与 SOTA 摸底（目标 = `Rank #paidPlaces`，非 baseline）
- **scoring_formula**: `judge blind_swiss dossier (screen/Swiss/race/playoff per kit RULES)`
- **tie_break**: `none`
- **judge_visibility**: `blind_swiss`
- **leader_1_score**: `BLIND_WITHHELD`
- **leader_1_detail**: `BLIND_WITHHELD (check prior series finals)`
- **paid_line_score**: `BLIND_WITHHELD`
- **paid_line_detail**: `BLIND_WITHHELD (check prior series finals)`
- **house_baseline_score**: `not in top 0`
- **gate1_verdict**: `GO`
- **gate1_fingerprint**: `2b51f3267f558775`

## Gate 2: 本地评测与消融记录
- **local_eval_cmd**: `node tests/selftest.mjs`
- **our_local_score**: `54.3% greedy win rate vs warden1, 300 duels, ALL PASS`
- **gap_to_paid_line**: `BLIND_WITHHELD; 8 subs at gate1, 50 paid places`
- **token_cost_usd**: `0.00`

| Round | Hypothesis / Change | Local Score | Gap to `#paidPlaces` | Token Cost ($) | Keep? |
|---|---|---:|---:|---:|---|
| v1 | chain+FourWinds duel, warden HP tuned 40->64 | 54.3% win (300 sims) | blind | 0.00 | keep |

## Gate 3: 终审签批（pre-review → 总包 → final preflight）
- **submission_commit**: `TODO`
- **review_round**: `1`
- **dead_ui_and_exploit_tested**: `true`
- **manager_verdict**: `PENDING`
- **manager_notes**: `pre-review: awaiting APPROVE`
