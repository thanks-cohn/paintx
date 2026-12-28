import { profile, need } from './premium-contract.mjs';
import trust from './sandbox-trust.json' with { type: 'json' };

// Only public, product-specific trust material is packaged.
function configuredProfile() {
	if (!trust.root) return null;
	need(/^price_[A-Za-z0-9]+$/.test(trust.price));
	need(!Object.hasOwn(trust.root, 'd'));
	return { ...profile('sandbox', 'symmutvipaafyreltxuq', trust.root), price: trust.price, previousPrice: trust.previousPrice, candidate: true };
}

export const licensingProfile = configuredProfile();
