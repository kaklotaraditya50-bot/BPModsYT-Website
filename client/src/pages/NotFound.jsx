import React from 'react';
import { useNavigate } from '../router';
import { Icon, Button, Empty } from '../components/ui';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="page container" style={{ paddingTop: 70, paddingBottom: 60 }}>
      <Empty
        icon="search"
        title="404 — page not found"
        text="That link does not exist on OG BAAZIGAR. It may have been renamed, unpublished or never existed."
        action={
          <div className="row center">
            <Button variant="primary" icon="home" onClick={() => navigate('/')}>
              Go home
            </Button>
            <Button icon="grid" onClick={() => navigate('/mods')}>
              Browse mods
            </Button>
          </div>
        }
      />
      <p className="tiny dim" style={{ textAlign: 'center', marginTop: 22 }}>
        <Icon name="info" size={13} /> Error 404 · OG BAAZIGAR
      </p>
    </div>
  );
}
