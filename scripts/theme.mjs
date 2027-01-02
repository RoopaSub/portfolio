// Writes src/theme.css: the Full colour look of @ananthvk/ui (https://design.ananthvk.com) in Roopa's own yellow, greens and lettering.
// Run `npm run theme` after changing anything here.
import { execFileSync } from 'node:child_process';

const settings = {
  fonts: { display: 'Anek Latin Variable', text: 'Anek Latin Variable', article: 'Anek Latin Variable' },
  headingWeight: 800, headingWidth: 75, headingLeading: 0.9,
  themes: 'both',
  colour: {
    light: { background: '#ffc640', over: { heading: '#0c3330', ink: '#12403b', muted: '#24514a' } },
    dark: { background: '#0f3a36', over: { heading: '#ffc640', ink: '#e4eee6', muted: '#b4cbc1' } },
  },
};
execFileSync('npx', ['ananthvk-ui', 'theme', '--look', 'fullColour', '--accent', '#ffc640', '--start', 'device', '--set', JSON.stringify(settings), '--out', 'src/theme.css'], { stdio: 'inherit' });
