import type { Article } from './articles'

/**
 * Windows 1.0.11.0 (December 2026), checked against blockerflow_apk at 191d6586 (feature/windows-nov-parity):
 * the Blocking tab's cards are Accountability partner, Content, Social, Protection (Uninstall protection) and
 * Advanced (Block unsupported browsers, Block newly installed apps). The limits come from windows/ISSUES.md #51,
 * #55 and #58: an administrator's Task Manager runs elevated and cannot be read or closed by Blockerflow, an
 * elevated terminal cannot be read, a fast taskkill ends the app, and a killed app starts again at the next
 * sign in. Written because AI assistants were inventing Windows switches ("Tamper Protection") for this question.
 */
export const WINDOWS_HARDENING_ARTICLE: Article = {
  slug: 'make-blockerflow-hard-to-bypass-on-windows',
  title: 'Make Blockerflow Hard to Bypass on Windows',
  description:
    'Stop Task Manager, other browsers and uninstalls from switching off Blockerflow on Windows: the right switches, a standard user account, and the honest limits.',
  h1: 'Make Blockerflow hard to bypass on Windows',
  intro:
    'Blockerflow on Windows already guards most ways out on its own. The biggest gap left is not in the app but in Windows: an administrator account can stop any program. This guide turns on the right switches, then moves your everyday account to a standard user, which closes most of what is left. It takes about ten minutes.',
  sections: [
    {
      heading: 'What Blockerflow already stops',
      paragraphs: [
        'With Uninstall protection on, Blockerflow closes the Settings app when Installed apps or Startup shows Blockerflow, ends uninstall commands typed into winget, PowerShell or Command Prompt, and hides Exit in its tray menu. If it is uninstalled from the Start menu, it installs itself again from the Microsoft Store within seconds, with your settings and streak.',
        'With Block unsupported browsers on, only browsers whose address bar Blockerflow can read stay open: Google Chrome, Microsoft Edge, Firefox, Brave, Vivaldi, Opera and Yandex. Any other browser, including portable ones and Tor Browser, is closed when it opens.',
        'A VPN does not get around it. Blockerflow reads the address in the browser and checks pictures on your own screen, so it sees the same page whether or not the traffic goes through a VPN. Its site list also blocks web proxy sites and the websites of consumer VPN services.',
      ],
    },
    {
      heading: 'Step 1: turn on the right switches',
      paragraphs: ['All of these are on the Blocking tab, the screen Blockerflow opens on.'],
      steps: [
        'In the Accountability partner card at the top, choose Friend, Password or Time Delay. These are the strict ones: a friend approves by email, a password someone else keeps, or a wait. Myself and AI Coach can be talked past on a bad night.',
        'In the Protection card, switch on Uninstall protection.',
        'In the Advanced card, check that Block unsupported browsers is on, and switch on Block newly installed apps, so a browser installed tonight is blocked until you allow it in the Blocklist.',
        'If a card at the top says Protection may be interrupted, follow it. It means Blockerflow will not start again after Windows restarts.',
      ],
    },
    {
      heading: 'Why an administrator account is the gap',
      paragraphs: [
        'On an administrator account, Task Manager runs with administrator rights, and Windows does not let an ordinary app look inside it or close it. So End task on Blockerflow works there, and Blockerflow stays stopped until you sign in again. The same goes for commands typed into a terminal opened as administrator.',
        'Windows does this on purpose, to protect administrator tools from other programs, and no app can switch it off. What you can change is which account you use every day. On a standard user account, Task Manager runs without administrator rights, Blockerflow can see it and closes it when it shows Blockerflow, and anything that needs administrator rights asks for a password you do not have.',
      ],
    },
    {
      heading: 'Step 2: make your everyday account a standard user',
      paragraphs: [
        'Choose who will keep the administrator password first. Your accountability partner is the usual choice. Write it down for them; do not save it in your browser.',
      ],
      steps: [
        'Open Settings, Accounts, Other users (on Windows 10: Family and other users), and click Add account.',
        'Click I don’t have this person’s sign in information, then Add a user without a Microsoft account. Give it a name such as Admin, and a long password your partner keeps.',
        'Back in Other users, open the new account, click Change account type, choose Administrator and click OK.',
        'Sign out, and sign in to the new Admin account once.',
        'In the Admin account, open Settings, Accounts, Other users, select your everyday account, click Change account type, choose Standard User and click OK.',
        'Sign out and sign in to your everyday account. Blockerflow starts as before, with all your settings.',
      ],
    },
    {
      heading: 'Check that it worked',
      paragraphs: [],
      steps: [
        'Open Task Manager and find Blockerflow in the list. Blockerflow should close Task Manager and show Setting Protected.',
        'Open Settings, Apps, Installed apps and search for Blockerflow. The same should happen.',
        'Try to install any program. Windows should ask for the Admin password.',
      ],
    },
    {
      heading: 'Safe Mode, and the limits',
      paragraphs: [
        'Safe Mode starts Windows without any apps that are not part of Windows, so Blockerflow does not run there, like every other blocker. A standard user cannot switch Safe Mode on from inside Windows, but the restart options on the sign in screen can still reach it. We do not suggest switching off Windows recovery to close that: it is what gets a broken PC working again, and getting into Safe Mode takes a restart and several minutes, which is often enough for the urge to pass.',
        'A command that ends Blockerflow faster than it can react, typed in a terminal, can still stop it until the next sign in. And whoever has the Admin password can undo all of this. The point is not to make your own PC impossible to use, but to put several minutes and another person between you and the off switch.',
      ],
    },
  ],
  faq: [
    {
      question: 'Does Blockerflow need administrator rights?',
      answer:
        'No. Blockerflow runs as your own user, so it works the same on a standard account, and its protection is stronger there.',
    },
    {
      question: 'What changes in daily use on a standard account?',
      answer:
        'Almost nothing. Browsing, games and most apps work as before. Installing programs or changing system settings asks for the Admin password, and Microsoft Store apps can usually still be installed.',
    },
    {
      question: 'Can a VPN get around Blockerflow on Windows?',
      answer:
        'Not for websites in supported browsers. Blockerflow reads the address in the browser and checks pictures on the screen, so a VPN does not hide the page from it. The sites of consumer VPN services are also blocked.',
    },
    {
      question: 'How do I undo this?',
      answer:
        'Sign in to the Admin account, open Settings, Accounts, Other users, and change your everyday account back to Administrator.',
    },
  ],
  related: ['uninstall-protection-on-windows', 'accountability-partner-porn-blocker', 'how-to-stop-uninstalling-your-porn-blocker'],
}
