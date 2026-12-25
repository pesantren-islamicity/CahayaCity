import {
  Bus,
  Car,
  Construction,
  Droplets,
  FileText,
  HeartPulse,
  HelpCircle,
  Lightbulb,
  ShieldAlert,
  Siren,
  TrafficCone,
  Trash2,
  Trees,
  Waves,
  Wifi,
  Wind,
} from 'lucide-react';

interface ServiceIconProps {
  name: string;
  className?: string;
}

export function ServiceIcon({ name, className = 'w-7 h-7' }: ServiceIconProps) {
  switch (name) {
    case 'Construction':
      return <Construction className={className} />;
    case 'Lightbulb':
      return <Lightbulb className={className} />;
    case 'Trash2':
      return <Trash2 className={className} />;
    case 'Siren':
      return <Siren className={className} />;
    case 'Waves':
      return <Waves className={className} />;
    case 'TrafficCone':
      return <TrafficCone className={className} />;
    case 'Trees':
      return <Trees className={className} />;
    case 'ShieldAlert':
      return <ShieldAlert className={className} />;
    case 'Droplets':
      return <Droplets className={className} />;
    case 'Car':
      return <Car className={className} />;
    case 'FileText':
      return <FileText className={className} />;
    case 'Bus':
      return <Bus className={className} />;
    case 'Wind':
      return <Wind className={className} />;
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'Wifi':
      return <Wifi className={className} />;
    default:
      return <HelpCircle className={className} />;
  }
}
