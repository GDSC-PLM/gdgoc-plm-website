-- Existing revisions omit these optional presentation fields and remain valid.
alter function cms_private.content_schema(public.cms_area) rename to content_schema_before_public_site;
create function cms_private.content_schema(p_area public.cms_area)
returns jsonb language sql immutable set search_path = '' as $$
  select cms_private.content_schema_before_public_site(p_area) || case p_area
    when 'settings' then '{"cmsCollections":{"type":"labels"}}'::jsonb
    when 'board' then '{"boardGroup":{"type":"choice","values":["executives","deputies"]}}'::jsonb
    when 'games' then '{"creator":{"type":"line","max":120},"icon":{"type":"image"}}'::jsonb
    else '{}'::jsonb end;
$$;

alter function cms_private.validate_content_fields(public.cms_area,jsonb,boolean) rename to validate_before_public_site;
create function cms_private.validate_content_fields(p_area public.cms_area, p_fields jsonb, p_publish boolean)
returns void language plpgsql set search_path = '' as $$
declare selection jsonb := p_fields -> 'cmsCollections';
begin
  if p_area = 'settings' and selection is not null then
    if jsonb_typeof(selection) <> 'array' then
      raise exception 'Choose from the listed collections' using errcode = '22023', detail = 'cmsCollections';
    end if;
    if not selection <@ '["events","blogs","projects","team","partners","games"]'::jsonb
       or jsonb_array_length(selection) <> (select count(distinct value) from jsonb_array_elements(selection)) then
      raise exception 'Choose each listed collection once' using errcode = '22023', detail = 'cmsCollections';
    end if;
    perform cms_private.validate_before_public_site(p_area, p_fields - 'cmsCollections', p_publish);
  else
    perform cms_private.validate_before_public_site(p_area, p_fields, p_publish);
  end if;
end;
$$;

alter function cms_private.allowed_content_url(text,text) rename to allowed_content_url_before_public_site;
create function cms_private.allowed_content_url(p_url text, p_kind text)
returns boolean language sql immutable set search_path = '' as $$
  select cms_private.allowed_content_url_before_public_site(p_url, p_kind)
    or coalesce(p_kind = 'game' and p_url in (
      'https://flappy-haribon.vercel.app/', 'https://thunderbot99.github.io/GDGoC-Matching/'
    ), false);
$$;

-- Keep private previews and public details on the same presentation fields.
create or replace function public.cms_public_article(p_revision uuid)
returns table(title text, slug text, fields jsonb) language sql stable security definer set search_path = '' as $$
  select l.title, l.slug, coalesce((select jsonb_object_agg(key,value) from jsonb_each(l.fields)
    where key = any(array['category','statusLabel','kind','role','issueLabel','startsAt','endsAt',
      'mode','venue','releaseDate','cover','photo','logo','download','body','bio','answer',
      'description','registrationUrl','outboundUrl','websiteUrl','instructions','tags','topics',
      'metaTitle','metaDescription','socialImage','creator','icon','boardGroup'])), '{}')
  from cms_private.live_content l where l.revision_id = p_revision and l.area <> 'settings';
$$;

-- Reuse list pagination and ordering. Only the live revision can supply card details.
create function public.cms_public_cards(p_collection text, p_filter text default '', p_sort text default '', p_page integer default 1)
returns table(id uuid, title text, slug text, collection text, category text, summary text, image jsonb,
  featured boolean, event_date text, presentation jsonb)
language sql stable security definer set search_path = '' as $$
  select card.id, card.title, card.slug, card.collection, card.category, card.summary,
    card.image, card.featured, card.event_date, coalesce((
      select jsonb_object_agg(e.key, e.value) from jsonb_each(l.fields) e
      where e.key = any(case l.area
        when 'games' then array['icon','creator','description','instructions','outboundUrl']
        when 'board' then array['role','boardGroup']
        when 'events' then array['venue']
        when 'zines' then array['issueLabel','releaseDate','download']
        else array[]::text[] end)
    ), '{}'::jsonb)
  from public.cms_public_list(p_collection, p_filter, p_sort, p_page) with ordinality card
  join cms_private.live_content l on l.id = card.id
  order by card.ordinality;
$$;

revoke all on function cms_private.content_schema(public.cms_area),
  cms_private.validate_content_fields(public.cms_area,jsonb,boolean), cms_private.allowed_content_url(text,text),
  public.cms_public_cards(text,text,text,integer) from public, anon, authenticated, service_role;
grant execute on function public.cms_public_cards(text,text,text,integer) to anon, authenticated;
