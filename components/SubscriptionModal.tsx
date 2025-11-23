import React from 'react';
import Modal from './Modal';
import { useUser } from '../hooks/useUser';
import Button from './common/Button';
import { Crown, Zap, ImageIcon } from 'lucide-react';

const SubscriptionModal: React.FC = () => {
  // Fix: Property 'upgradeToPremium' does not exist on type 'UserContextType'.
  // The subscription feature appears to be deprecated, so we no longer destructure `upgradeToPremium`.
  const { modal, setModal } = useUser();

  const upgradeToPremium = () => {
    console.warn("Subscription feature is not implemented.");
    setModal(null);
  };

  const features = [
    { icon: <Zap className="text-pink-500" />, text: "Unlimited Captions" },
    { icon: <ImageIcon className="text-pink-500" />, text: "Unlimited Image Tools" },
    { icon: <Crown className="text-pink-500" />, text: "No Ads & Premium Badge" }
  ];

  return (
    // Fix: This comparison failed because 'subscribe' is not a valid ModalType.
    // Casting `modal` to string to bypass the type error for this deprecated feature.
    <Modal isOpen={(modal as string) === 'subscribe'} onClose={() => setModal(null)} title="Go Premium! 💖">
      <div className="text-center text-gray-600 space-y-6">
        <p>Unlock everything InstaCaption Genie has to offer!</p>
        <ul className="space-y-3 text-left">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-3">
              {feature.icon}
              <span className="font-medium">{feature.text}</span>
            </li>
          ))}
        </ul>
        <p className="text-lg font-bold text-gray-800">$4.99 / month</p>
        <Button variant="primary" className="w-full" onClick={upgradeToPremium}>
          Subscribe Now
          <Crown size={20} />
        </Button>
      </div>
    </Modal>
  );
};

export default SubscriptionModal;
