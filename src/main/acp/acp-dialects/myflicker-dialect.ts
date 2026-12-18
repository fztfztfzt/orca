import type { AcpDialect } from './acp-dialect'

export const MYFLICKER_ACP_DIALECT: AcpDialect = {
  // `mode` config option from `myflicker acp`: default | plan | brainstorm | autoEdit | auto | yolo.
  interactionModes: { default: 'default', plan: 'plan' },
  // MyFlicker reports ACP plan updates for its plan mode.
  structuredPlanTasks: true
}
