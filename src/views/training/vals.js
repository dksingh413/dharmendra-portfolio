// Page data and view state, ported from the design mockup.
export const initialState = {};

export function computeVals() {
const SH_L = !!(this.state && this.state.light);
const SHELL = { rootCls: SH_L ? 'theme light' : 'theme', isLight: SH_L, isDark: !SH_L, themeLabel: SH_L ? 'Switch to dark mode' : 'Switch to light mode', toggleTheme: () => this.setState({ light: !SH_L }),
menuOpen: !!(this.state && this.state.menu), menuExp: (this.state && this.state.menu) ? 'true' : 'false', openMenu: () => this.setState({ menu: true }), closeMenu: () => this.setState({ menu: false }),
tab_home: 'false', tab_work: 'false', tab_ai: 'false', tab_contact: 'false', go_home: () => {}, go_work: () => {}, go_ai: () => {}, go_contact: () => {} };
return { ...SHELL };
}
