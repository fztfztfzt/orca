import { join } from 'node:path'
import type { AcpLaunchSpec } from '../acp/launch/acp-launch-contract'
import { MYFLICKER_ACP_DIALECT } from '../acp/acp-dialects/myflicker-dialect'
import { directoryAccountBinding } from '../acp/launch/acp-account-binding'
import { deliverAppendSystemPromptInstructions } from '../acp/launch/acp-instructions'
import { agentSessionSetupFor } from '../../shared/agent-session/lifecycle/launch/agent-session-setup-commands'
import {
  resumeInvocationFromOptions,
  type StructuredAgentSessionHistory
} from '../native-chat/conversation-adoption/structured-agent-cli-conversations'

const MYFLICKER_SESSION_HISTORY: StructuredAgentSessionHistory = {
  // MyFlicker's session store is not scanned into Agent Session History yet; terminal resume by id works.
  rowAgents: [],
  resumeAgents: ['myflicker'],
  rowSessionId: (link) => link.handle.nativeId,
  // `-r [session-id]` / `--resume [session-id]` resumes a stored session.
  parseResumeArgs: (args) =>
    resumeInvocationFromOptions(args, {
      targetless: [],
      markers: ['-r', '--resume']
    })
}

function myflickerInstallDirectories(input: {
  env: Readonly<Record<string, string>>
  homePath: string
}): string[] {
  const { env, homePath } = input
  if (process.platform === 'win32') {
    const appData = env.APPDATA?.trim() || join(homePath, 'AppData', 'Roaming')
    return [join(appData, 'npm')]
  }
  return [join(homePath, '.local', 'bin'), '/usr/local/bin']
}

export const MYFLICKER_LAUNCH_SPEC: AcpLaunchSpec = {
  agent: 'myflicker',
  command: 'myflicker',
  // `myflicker acp` serves ACP over stdio; the interactive TUI is the default without the subcommand.
  args: () => ['acp'],
  env: {},
  dialect: MYFLICKER_ACP_DIALECT,
  loginCommand: agentSessionSetupFor('myflicker')?.loginCommand ?? [],
  account: directoryAccountBinding('MYFLICKER_HOME', (homePath) => join(homePath, '.myflicker')),
  installDirectories: myflickerInstallDirectories,
  // MyFlicker's ACP server first ships in the 2.x runtime.
  minimumVersions: ['2.0.0'],
  // A disposable session lists the available models and their thought levels.
  modelDiscovery: { kind: 'session', listingNamesConfiguredModel: false },
  instructions: deliverAppendSystemPromptInstructions,
  transcriptImport: null,
  sessionHistory: MYFLICKER_SESSION_HISTORY,
  // MyFlicker ACP does not implement session/delete yet.
  keepsEverySession: true
}
