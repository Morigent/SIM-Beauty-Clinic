<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Week 12 — Program Klinik &amp; Upload Gambar</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --teal: #1a6b5e;
            --teal-dark: #0f453c;
            --orange: #e06c3a;
            --bg: #f7faf9;
            --text: #1f2937;
            --muted: #6b7280;
            --border: #e5e7eb;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
        header {
            position: sticky; top: 0; z-index: 40;
            display: flex; align-items: center; justify-content: space-between;
            padding: 1rem 2.5rem; background: rgba(255, 255, 255, 0.96);
            border-bottom: 1px solid rgba(0, 0, 0, 0.06); backdrop-filter: blur(8px);
        }
        .logo { display: flex; align-items: center; gap: 0.5rem; text-decoration: none; color: var(--teal-dark); }
        .logo-icon { font-size: 1.35rem; color: var(--orange); }
        .logo-text { font-family: 'Playfair Display', serif; font-size: 1.5rem; font-weight: 700; }
        nav { display: flex; gap: 1.5rem; }
        .nav-link { text-decoration: none; color: #4b5563; font-weight: 500; font-size: 0.95rem; }
        .nav-link.active, .nav-link:hover { color: var(--teal-dark); font-weight: 600; }
        main { max-width: 1180px; margin: 0 auto; padding: 2.5rem 1.5rem 4rem; }
        .page-head { margin-bottom: 2rem; }
        .eyebrow {
            display: inline-block; font-size: 0.78rem; font-weight: 700;
            letter-spacing: 0.08em; text-transform: uppercase;
            color: var(--teal-dark); background: #d0eeea; padding: 0.25rem 0.7rem;
            border-radius: 999px; margin-bottom: 0.6rem;
        }
        h1 { font-family: 'Playfair Display', serif; font-size: 2.2rem; color: var(--teal-dark); }
        .sub { color: var(--muted); margin-top: 0.35rem; font-size: 0.95rem; }
        .alert {
            padding: 1rem 1.25rem; border-radius: 12px; margin-bottom: 1.5rem; font-size: 0.92rem;
        }
        .alert-success { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
        .alert-error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
        .alert-error ul { margin-top: 0.45rem; padding-left: 1.2rem; }
        .layout-grid { display: grid; grid-template-columns: 370px 1fr; gap: 2rem; align-items: start; }
        .card {
            background: #fff; border: 1px solid var(--border); border-radius: 18px;
            padding: 1.6rem; box-shadow: 0 8px 24px rgba(15, 69, 60, 0.05);
        }
        .card-title { font-family: 'Playfair Display', serif; font-size: 1.3rem; color: var(--teal-dark); margin-bottom: 1.1rem; }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.35rem; }
        .form-control {
            width: 100%; padding: 0.65rem 0.85rem; border: 1px solid #d1d5db;
            border-radius: 10px; font-family: inherit; font-size: 0.92rem; background: #fff;
        }
        .form-control:focus { outline: none; border-color: var(--teal); }
        .form-control.is-invalid { border-color: #dc2626; background: #fffafa; }
        .field-hint { font-size: 0.78rem; color: var(--muted); margin-top: 0.35rem; }
        .field-error { font-size: 0.8rem; color: #b91c1c; margin-top: 0.35rem; font-weight: 500; }
        .preview-box {
            display: none; margin-top: 0.6rem; border-radius: 10px; overflow: hidden;
            border: 1px solid var(--border); background: #f3f4f6;
        }
        .preview-box img { width: 100%; max-height: 180px; object-fit: cover; display: block; }
        .btn-submit {
            width: 100%; margin-top: 0.4rem; padding: 0.8rem 1.2rem; border: 0;
            border-radius: 10px; background: var(--teal); color: #fff;
            font-weight: 600; font-size: 0.95rem; cursor: pointer;
        }
        .btn-submit:hover { background: var(--teal-dark); }
        .programs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.4rem; }
        .program-card {
            background: #fff; border: 1px solid var(--border); border-radius: 16px;
            overflow: hidden; display: flex; flex-direction: column;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
        }
        .program-img { width: 100%; height: 195px; object-fit: cover; background: #e8f6f3; display: block; }
        .program-body { padding: 1.1rem; display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
        .program-name { font-family: 'Playfair Display', serif; font-size: 1.2rem; color: var(--teal-dark); }
        .program-desc { font-size: 0.88rem; color: #4b5563; }
        .program-meta {
            margin-top: auto; padding-top: 0.75rem; border-top: 1px solid #f3f4f6;
            font-size: 0.76rem; color: var(--muted); word-break: break-all;
        }
        .program-meta a { color: var(--teal); text-decoration: none; font-weight: 600; }
        .btn-delete {
            margin-top: 0.6rem; padding: 0.4rem 0.75rem; border: 1px solid #fecaca;
            background: #fef2f2; color: #b91c1c; border-radius: 8px;
            font-size: 0.78rem; font-weight: 600; cursor: pointer;
        }
        .empty-state {
            background: #fff; border: 1px dashed #cbd5e1; border-radius: 16px;
            padding: 3rem 1.5rem; text-align: center; color: var(--muted);
        }
        @media (max-width: 860px) {
            header { padding: 1rem 1.25rem; }
            .layout-grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <header>
        <a href="<?php echo e(route('home')); ?>" class="logo">
             <img class="logo-image" src="<?php echo e(asset('assets/Logo.jpg')); ?>" alt="Foto logo Klinik">
            <span class="logo-text">Klinik</span>
        </a>
        <nav>
            <a href="<?php echo e(route('home')); ?>" class="nav-link">Beranda</a>
            <a href="<?php echo e(route('programs.index')); ?>" class="nav-link active">Program</a>
        </nav>
    </header>

    <main>
        <div class="page-head">
            <h1>Program Kecantikan Klinik</h1>
            <p class="sub">Unggah gambar program</p>
        </div>

        <?php if(session('success')): ?>
            <div class="alert alert-success"><?php echo e(session('success')); ?></div>
        <?php endif; ?>

        <?php if($errors->any()): ?>
            <div class="alert alert-error">
                <strong>Upload ditolak. Periksa input Anda:</strong>
                <ul>
                    <?php $__currentLoopData = $errors->all(); $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $error): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <li><?php echo e($error); ?></li>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                </ul>
            </div>
        <?php endif; ?>

        <div class="layout-grid">
            <section class="card">
                <h2 class="card-title">Upload Gambar Program</h2>

                <form action="<?php echo e(route('programs.store')); ?>" method="POST" enctype="multipart/form-data">
                    <?php echo csrf_field(); ?>

                    <div class="form-group">
                        <label for="nama">Nama Program (Opsional)</label>
                        <input
                            type="text"
                            id="nama"
                            name="nama"
                            class="form-control <?php $__errorArgs = ['nama'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?> is-invalid <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>"
                            value="<?php echo e(old('nama')); ?>"
                            placeholder="Contoh: Glowing Treatment 30 Hari">
                        <?php $__errorArgs = ['nama'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?>
                            <p class="field-error"><?php echo e($message); ?></p>
                        <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                    </div>

                    <div class="form-group">
                        <label for="deskripsi">Deskripsi Singkat (Opsional)</label>
                        <textarea
                            id="deskripsi"
                            name="deskripsi"
                            rows="3"
                            class="form-control <?php $__errorArgs = ['deskripsi'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?> is-invalid <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>"
                            placeholder="Deskripsi singkat manfaat program..."><?php echo e(old('deskripsi')); ?></textarea>
                        <?php $__errorArgs = ['deskripsi'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?>
                            <p class="field-error"><?php echo e($message); ?></p>
                        <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                    </div>

                    <div class="form-group">
                        <label for="image">Pilih File Gambar (<code>image</code>)</label>
                        <input
                            type="file"
                            id="image"
                            name="image"
                            accept="image/*"
                            class="form-control <?php $__errorArgs = ['image'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?> is-invalid <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>">
                        <p class="field-hint">Wajib gambar (JPG, PNG, GIF, BMP, SVG, WEBP) maksimal 2048 KB (2 MB).</p>
                        <?php $__errorArgs = ['image'];
$__bag = $errors->getBag($__errorArgs[1] ?? 'default');
if ($__bag->has($__errorArgs[0])) :
if (isset($message)) { $__messageOriginal = $message; }
$message = $__bag->first($__errorArgs[0]); ?>
                            <p class="field-error"><?php echo e($message); ?></p>
                        <?php unset($message);
if (isset($__messageOriginal)) { $message = $__messageOriginal; }
endif;
unset($__errorArgs, $__bag); ?>
                        <div class="preview-box" id="preview-box">
                            <img id="preview-img" src="" alt="Preview gambar program">
                        </div>
                    </div>

                    <button type="submit" class="btn-submit">Simpan Program &amp; Upload</button>
                </form>
            </section>

            <section>
                <?php if($programs->count() > 0): ?>
                    <div class="programs-grid">
                        <?php $__currentLoopData = $programs; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $program): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                            <article class="program-card">
                                <?php if($program->image): ?>
                                    <img
                                        src="<?php echo e(asset('storage/' . $program->image)); ?>"
                                        alt="<?php echo e($program->nama); ?>"
                                        class="program-img">
                                <?php endif; ?>
                                <div class="program-body">
                                    <h3 class="program-name"><?php echo e($program->nama); ?></h3>
                                    <?php if($program->deskripsi): ?>
                                        <p class="program-desc"><?php echo e($program->deskripsi); ?></p>
                                    <?php endif; ?>
                                    <div class="program-meta">
                                        <div><strong>Path DB:</strong> <?php echo e($program->image); ?></div>
                                        <?php if($program->image): ?>
                                            <div>
                                                <strong>URL Publik:</strong>
                                                <a href="<?php echo e(asset('storage/' . $program->image)); ?>" target="_blank" rel="noopener noreferrer">
                                                    <?php echo e(asset('storage/' . $program->image)); ?>

                                                </a>
                                            </div>
                                        <?php endif; ?>
                                        <form action="<?php echo e(route('programs.destroy', $program->id)); ?>" method="POST">
                                            <?php echo csrf_field(); ?>
                                            <?php echo method_field('DELETE'); ?>
                                            <button type="submit" class="btn-delete">Hapus</button>
                                        </form>
                                    </div>
                                </div>
                            </article>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    </div>
                <?php else: ?>
                    <div class="empty-state">
                        Belum ada program tersimpan di database. Silakan unggah gambar melalui formulir di samping.
                    </div>
                <?php endif; ?>
            </section>
        </div>
    </main>

    <script>
        const imageInput = document.getElementById('image');
        const previewBox = document.getElementById('preview-box');
        const previewImg = document.getElementById('preview-img');
        if (imageInput && previewBox && previewImg) {
            imageInput.addEventListener('change', (e) => {
                const file = e.target.files?.[0];
                if (!file || !file.type.startsWith('image/')) {
                    previewBox.style.display = 'none';
                    return;
                }
                previewImg.src = URL.createObjectURL(file);
                previewBox.style.display = 'block';
            });
        }
    </script>
</body>
</html>
<?php /**PATH C:\kumpulansmt5\Pratikum\Prak_Mob\Project\week5\clinic\week-12\resources\views/programs.blade.php ENDPATH**/ ?>