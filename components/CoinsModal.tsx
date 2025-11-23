import React from 'react';
import Modal from './Modal';
import { useUser } from '../hooks/useUser';
import Button from './common/Button';
import { Coins } from 'lucide-react';

const CoinsModal: React.FC = () => {
  const { modal, setModal } = useUser();

  return (
    <Modal isOpen={modal === 'coins'} onClose={() => setModal(null)} title="Not Enough Coins!">
      <div className="text-center text-gray-600 space-y-4">
        <p>You've run out of credits!</p>
        <p>Visit your profile to buy a coin pack, or watch ads in the 'Earn' tab to get more for free.</p>
        <div className="space-y-3 pt-4">
           <Button variant="primary" className="w-full" onClick={() => setModal(null)}>
            Okay, Got It
            <Coins size={20} />
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CoinsModal;