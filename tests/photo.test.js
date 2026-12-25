import {afterEach,expect,it,vi} from 'vitest';
import {preparePhoto} from '../src/services/photo';

afterEach(()=>vi.unstubAllGlobals());

it('keeps smaller files and closes decoded images',async()=>{
  const file={type:'image/jpeg',size:3000000};
  const bitmap={width:3840,height:2160,close:vi.fn()};
  const canvas={getContext:()=>({drawImage:vi.fn()}),toBlob:cb=>cb({size:200000})};
  vi.stubGlobal('createImageBitmap',async()=>bitmap);
  vi.stubGlobal('document',{createElement:()=>canvas});
  vi.stubGlobal('FileReader',class {
    readAsDataURL(blob){this.result=blob.size;this.onload()}
  });
  expect(await preparePhoto(file,true)).toBe(200000);
  expect(canvas).toMatchObject({width:1920,height:1080});
  expect(bitmap.close).toHaveBeenCalledOnce();
  canvas.toBlob=cb=>cb({size:4000000});
  expect(await preparePhoto(file,true)).toBe(file.size);
  expect(await preparePhoto({...file,size:100},true)).toBe(100);
});

it('rejects invalid evidence before upload',async()=>{
  await expect(preparePhoto({type:'image/jpeg',size:6000000},true)).rejects.toThrow('5 MB');
  await expect(preparePhoto({type:'text/plain',size:20},true)).rejects.toThrow('JPEG');
});
