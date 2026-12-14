<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#f0f9ff;font-family:Arial,Helvetica,sans-serif;color:#1f2937">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
    <tr><td style="background:#0369a1;color:#ffffff;padding:18px 24px;font-size:18px;font-weight:bold">E-Ticketing Tengkayu</td></tr>
    <tr><td style="padding:24px">
        <p style="margin:0 0 12px">Halo {{ $p->nama_pemesan }},</p>
        @foreach ($paragraf as $teks)
            <p style="margin:0 0 12px;line-height:1.5">{!! $teks !!}</p>
        @endforeach
        <table role="presentation" width="100%" cellpadding="6" cellspacing="0" style="margin:16px 0;border-collapse:collapse;font-size:14px">
            @foreach ($rincian as $label => $nilai)
                <tr>
                    <td style="color:#6b7280;border-bottom:1px solid #e5e7eb;width:40%">{{ $label }}</td>
                    <td style="font-weight:bold;border-bottom:1px solid #e5e7eb">{{ $nilai }}</td>
                </tr>
            @endforeach
        </table>
        @if ($denganTautan)
            <p style="margin:20px 0"><a href="{{ $tautan }}" style="background:#0284c7;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold">Buka Pesanan Saya</a></p>
        @endif
        <p style="margin:16px 0 0;font-size:12px;color:#6b7280">Email ini dikirim otomatis. Proyek akademik Pemrograman Web - Teknik Komputer, bukan layanan resmi Pelabuhan Tengkayu.</p>
    </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
