import { featureModules } from '../../utils/constants.js';
import { navIconMap } from '../ui/icons.jsx';

export default function FeatureSelector({ currentFeatureKey, onSelect }) {
  return (
    <div className="panel flex items-center gap-2 overflow-x-auto px-2 py-2">
      {featureModules.map((feature) => {
        const Icon = navIconMap[feature.key];
        const isActive = currentFeatureKey === feature.key;

        return (
          <button
            key={feature.key}
            className={`segmented-option ${isActive ? 'segmented-option-active' : ''}`}
            type="button"
            onClick={() => onSelect(feature.path)}
          >
            <Icon className="h-4 w-4" />
            <span>{feature.label}</span>
          </button>
        );
      })}
    </div>
  );
}
