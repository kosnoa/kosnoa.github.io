# Run from the repository root with bundle exec ruby .github/tests/test_blog.rb
require 'fileutils'
require 'json'
require 'minitest'
require 'nokogiri'
require 'open3'
require 'tmpdir'
require 'uri'

class BlogTest < Minitest::Test
  ORIGIN = 'https://kosnoa.com'
  CORE = %w[/ /about/ /blog/ /archives/ /navigator/ /tags/ /categories/ /search/
            /subscribe/ /resume/developer/ /resume/education/].freeze

  def self.build(tmp)
    source = File.join(tmp, 'source')
    @output = File.join(tmp, 'site')
    # Use current edits, without publishing a local draft or copying ignored folders.
    files = %w[--cached --others].flat_map do |scope|
      names = IO.popen(['git', 'ls-files', '-z', scope, '--exclude-standard'], &:read).split("\0")
      scope == '--others' ? names.reject { |path| path.start_with?('_posts/') } : names
    end
    files.each do |path|
      next if path.start_with?('.') || !File.file?(path)
      dest = File.join(source, path)
      FileUtils.mkdir_p(File.dirname(dest))
      FileUtils.cp(path, dest)
    end

    cases = {
      'qa-draft' => 'published: false',
      'qa-hidden' => 'hidden: true',
      'qa-noindex' => 'sitemap: false',
      'qa-solution' => "problem: QA 예제\ntags: [BOJ, C++, BFS]"
    }
    cases.each do |name, fields|
      File.write(File.join(source, "_posts/2026-12-01-#{name}.md"), <<~POST)
        ---
        title: #{name}
        categories: [#{name}]
        #{fields}
        ---
        #{name} body
      POST
    end
    FileUtils.mkdir_p(File.join(source, 'graphify-out'))
    File.write(File.join(source, 'graphify-out/sample.txt'), 'analysis')
    env = { 'JEKYLL_ENV' => 'production', 'PAGES_REPO_NWO' => 'kosnoa/kosnoa.github.io' }
    log, status = Open3.capture2e(env, 'bundle', 'exec', 'jekyll', 'build',
                                 '--source', source, '--destination', @output)
    abort log unless status.success?
  end

  def self.output
    @output
  end

  def file(path)
    name = URI::DEFAULT_PARSER.unescape(path)
    File.join(self.class.output, name.end_with?('/') ? name + 'index.html' : name)
  end

  def html(path)
    Nokogiri::HTML(File.read(file(path)), nil, 'UTF-8')
  end

  def xml(path)
    Nokogiri::XML(File.read(file(path))) { |cfg| cfg.strict.nonet }.remove_namespaces!
  end

  def test_visibility_across_outputs
    refute File.exist?(file('/graphify-out'))
    hidden = Dir.glob(file('/**/qa-hidden/index.html'))
    assert_equal 1, hidden.size
    assert_includes File.read(hidden.first), 'content="noindex"'
    leaked = Dir.glob(file('/**/*.{html,xml}')).select do |path|
      text = File.read(path)
      text.include?('qa-draft') || (path != hidden.first && text.include?('qa-hidden'))
    end
    assert_empty leaked
    refute Dir.glob(file('/**/qa-draft/**')).any?
  end

  def test_sitemap_has_only_canonical_pages
    urls = xml('/sitemap.xml').css('loc').map(&:text)
    assert_equal urls.uniq, urls
    CORE.each { |path| assert_includes urls, ORIGIN + path }
    refute urls.any? { |link| link.match?(%r{/(rss/|resume/|.*\.xml|.*bfs-basics/|.*qa-noindex/)$}) }
    urls.each do |url|
      assert url.start_with?(ORIGIN + '/'), url
      document = html(url.delete_prefix(ORIGIN))
      assert_equal [url], document.css('link[rel="canonical"]').map { |node| node['href'] }
      assert_empty document.css('meta[http-equiv="refresh"]')
    end
    assert_includes File.read(file('/robots.txt')), ORIGIN + '/sitemap.xml'
  end

  def test_public_post_lists_and_old_bookmarks
    entries = xml('/search.xml').css('entry url').map(&:text)
    assert_includes entries.join, 'qa-noindex'
    assert_equal entries, html('/archives/').css('.story').map { |a| a['href'] }
    assert_equal entries.sort, html('/navigator/').css('.story').map { |a| a['href'] }.sort
    solutions = html('/navigator/').css('#problems .story').map { |a| a['href'] }
    tagged = html('/tags/').css('[data-tags]').filter_map do |li|
      li.at_css('a')['href'] if JSON.parse(li['data-tags']).include?('BOJ')
    end
    assert_equal solutions.sort, tagged.sort
    assert_includes solutions, '/algorithm/c++/gold/2023/01/12/BOJ_1963/'
    assert solutions.any? { |url| url.include?('qa-solution') }
    latest = html('/blog/')
    pages = entries.each_slice(10).to_a
    pages.each_with_index do |slice, index|
      doc = index.zero? ? latest : html("/page#{index + 1}/")
      assert_equal latest.at_css('.page-lead').text, doc.at_css('.page-lead').text
      assert_equal slice, doc.css('.latest-stories .story').map { |a| a['href'] }
      assert_equal (index + 1).to_s, doc.at_css('.pagination [aria-current=page]').text
    end
  end

  def test_local_dates_and_feed
    feed = xml('/feed.xml')
    entries = xml('/search.xml').css('entry')
    assert_equal entries.take(30).map { |e| ORIGIN + e.at_css('url').text },
                 feed.css('item guid').map(&:text)
    assert_equal feed.at_css('item pubDate').text, feed.at_css('channel > pubDate').text
    assert_equal ORIGIN + '/feed.xml', html('/rss/').at_css('link[rel=alternate]')['href']
    %w[dare-jpop encore exam-check-pending japan-concert-guide].each do |slug|
      path = "/개발/2026/12/18/#{slug}/"
      doc = html(path)
      assert_equal '2026.12.19', doc.at_css('time').text.strip
      entry = entries.find { |e| URI::DEFAULT_PARSER.unescape(e.at_css('url').text) == path }
      assert_match(/^2026-12-19T00:56:\d{2}\+09:00$/, entry.at_css('date').text)
    end
  end

  def test_semantics_and_sharing
    posts = xml('/search.xml').css('entry url').map(&:text)
    (CORE + posts).each do |url|
      doc = html(url)
      assert_equal 'ko', doc.at_css('html')['lang'], url
      assert_equal 'ko_KR', doc.at_css('meta[property="og:locale"]')['content'], url
      assert_equal 1, doc.css('title').size, url
      assert_equal 1, doc.css('meta[name="keywords"]').size, url
      assert_equal 1, doc.css('main h1').size, url
      assert_match %r{\Ahttps://}, doc.at_css('meta[property="og:image"]')['content']
      assert_equal ORIGIN + '/feed.xml', doc.at_css('link[rel=alternate]')['href']
      doc.css('.post-tags').each do |tags|
        assert_equal 'group', tags['role'], url
        assert_equal '태그', tags['aria-label'], url
      end
      levels = doc.css('main h1,main h2,main h3,main h4').map { |h| h.name[1].to_i }
      assert levels.each_cons(2).all? { |a, b| b <= a + 1 }, url
      ids = doc.css('main [id]').map { |node| node['id'] }
      doc.css('.article-toc-rail a').each { |a| assert_includes ids, a['href'][1..], url }
    end
  end

  def test_markdown_pages_keep_their_own_heading
    %w[/posting/ /README.en/ /README-cn/ /assets/lib/fastclick/
       /assets/lib/jquery_lazyload/ /assets/lib/pdfjs/].each do |url|
      headings = html(url).css('main h1')
      assert_equal 1, headings.size, url
      refute_empty headings.first['id'], url
    end
  end
end

Dir.mktmpdir('kosnoa-blog-test') do |tmp|
  BlogTest.build(File.realpath(tmp))
  exit Minitest.run
end
