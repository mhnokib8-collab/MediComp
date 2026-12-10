import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'MediCompare BD — Medicine Formulation & Per-Piece Price Comparison';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #F3F7FC 0%, #F8FAFD 52%, #F5F3FA 100%)',
          color: '#192038',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '9999px',
              backgroundColor: '#5A64B0',
            }}
          />
          <span
            style={{
              fontSize: '28px',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              color: '#192038',
            }}
          >
            MediCompare BD
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '920px' }}>
          <div
            style={{
              fontSize: '58px',
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: '#192038',
            }}
          >
            Compare matching medicine formulations by per-piece price.
          </div>
          <div
            style={{
              fontSize: '26px',
              lineHeight: 1.45,
              color: '#47506E',
            }}
          >
            Search by brand, generic INN, or manufacturer across Bangladesh with transparent listed MRP and pack-size context.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(25, 32, 56, 0.12)',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#646D8A',
          }}
        >
          <span>Informational reference only — consult a registered physician</span>
          <span style={{ color: '#5A64B0', fontWeight: 600 }}>BDT / piece</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
