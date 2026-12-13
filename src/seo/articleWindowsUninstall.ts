import type { Article } from './articles'

/**
 * Windows 1.0.11.0 (December 2026). Written against the shipped Windows app: Uninstall protection is on the
 * Blocking tab, in the Protection card. The new Windows 11 Start menu offers Uninstall on any app and no app can
 * block it, so while protection is on Blockerflow installs itself again from the Microsoft Store.
 */
export const WINDOWS_UNINSTALL_ARTICLE: Article = {
  slug: 'uninstall-protection-on-windows',
  title: 'Uninstall Protection on Windows: Blockerflow Comes Back',
  description:
    'Uninstalled from the Windows 11 Start menu? With Uninstall protection on, Blockerflow reinstalls itself from the Microsoft Store in seconds, with your streak.',
  h1: 'Uninstall protection on Windows: removed from Start, back in seconds',
  intro:
    'On Windows 11, any app can be uninstalled with a right click in the Start menu, and Windows does not let another app block that menu. So Blockerflow 1.0.11.0 does the next best thing: while Uninstall protection is on, it puts itself back from the Microsoft Store within seconds, with your streak, partner and lists.',
  media: {
    kind: 'video',
    video: 'windowsUninstallDemo',
    caption: 'Blockerflow uninstalled from the Start menu with protection on, and back 11 seconds later.',
  },
  sections: [
    {
      heading: 'Why the Start menu was the gap',
      paragraphs: [
        'Blockerflow already stops the usual ways out on Windows: removing it from Settings, Apps, uninstalling it with winget or PowerShell, and ending it in Task Manager, which only makes it start again. The Start menu was different. Right click, Uninstall, and Windows removes the app itself, with no chance for another program to step in. A user told us, and they were right.',
      ],
    },
    {
      heading: 'Turn on Uninstall protection',
      paragraphs: [],
      steps: [
        'Install or update Blockerflow from the Microsoft Store. You need version 1.0.11.0 or later.',
        'Open Blockerflow once after the update, so the protection can set itself up.',
        'On the Blocking tab, switch on Uninstall protection in the Protection card.',
      ],
    },
    {
      heading: 'What happens when it is uninstalled from Start',
      paragraphs: [
        'Windows removes the app, as it always does. A few seconds later Blockerflow installs itself again from the Microsoft Store and opens. In our test it was back 11 seconds after Windows finished removing it.',
        'Your settings, lists, accountability partner and streak come back with it. Blockerflow keeps a copy of its own data in a folder in your Windows user profile, and a small scheduled task, Blockerflow Keeper, checks that the app is still there. Nothing is uploaded. If your partner is a Friend and you are signed in, they get an email that Blockerflow was removed.',
      ],
    },
    {
      heading: 'Removing it for real',
      paragraphs: [
        'Turn off Uninstall protection first. That goes through your accountability partner, like every other protection. Once it is off, the task and the data copy are deleted, and Uninstall in the Start menu removes Blockerflow for good.',
      ],
    },
    {
      heading: 'The limits',
      paragraphs: [
        'Without internet the Store cannot install the app, so Windows opens its Store page instead, and it is installed again once you are online. An administrator can still delete the task from an elevated terminal. The goal is to take away the two second impulse, not to lock you out of your own PC.',
      ],
    },
  ],
  faq: [
    {
      question: 'Does Blockerflow need administrator rights for this?',
      answer:
        'No. The task runs as your own Windows user and only installs Blockerflow from the Microsoft Store when it is missing.',
    },
    {
      question: 'Is my data sent anywhere?',
      answer:
        'No. The copy of your settings and streak stays in your user profile on this PC. Your sign in stays encrypted for your Windows user, as it is in the app.',
    },
    {
      question: 'I uninstalled it and it did not come back. Why?',
      answer:
        'Check that Uninstall protection was on and that you opened Blockerflow once after updating to 1.0.11.0. With protection off, Uninstall removes it for good, as it should.',
    },
  ],
  related: ['make-blockerflow-hard-to-bypass-on-windows', 'how-to-stop-uninstalling-your-porn-blocker', 'accountability-partner-porn-blocker'],
}
